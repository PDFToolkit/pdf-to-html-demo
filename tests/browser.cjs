/* Real browser acceptance checks for both the standalone and documentation UI. */
const {chromium, firefox} = require('playwright');
const {unzipSync} = require('fflate');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

class BrowserChecks {
  constructor() {
    const args = process.argv.slice(2);
    const argument = (name, fallback) => { const index = args.indexOf(name); return index < 0 ? fallback : args[index + 1]; };
    this.base = new URL(argument('--base-url', 'http://127.0.0.1:8080/'));
    this.output = path.resolve(argument('--output', '_build/browser'));
    this.site = args.includes('--site');
    this.report = {passed: false, site: this.site, base: this.base.href, browsers: {}};
  }
  async run() {
    await fs.mkdir(this.output, {recursive: true});
    try {
      for (const [name, type] of Object.entries({chromium, firefox})) await this.browser(name, type);
      this.report.passed = true;
    } finally { await fs.writeFile(path.join(this.output, 'report.json'), JSON.stringify(this.report, null, 2) + '\n'); }
    process.stdout.write(JSON.stringify(this.report, null, 2) + '\n');
  }
  async browser(name, type) {
    const browser = await type.launch({headless: true});
    const record = this.report.browsers[name] = {version: browser.version(), checks: [], screenshots: []};
    record.structureInspection = {gallery: [], nativeWasm: null, untagged: null, hostile: null, lifecycle: [], keyboardMobile: null};
    const context = await browser.newContext({viewport: {width: 1440, height: 1100}, acceptDownloads: true});
    const page = await context.newPage();
    const requests = [], errors = [];
    context.on('request', request => requests.push({url: request.url(), method: request.method(), body: request.postData()}));
    page.on('pageerror', error => errors.push(error.message));
    const check = (description, condition = true) => { assert.ok(condition, description); record.checks.push(description); };
    const screenshot = async label => {
      const filename = name + '-' + label + '.png';
      await page.screenshot({path: path.join(this.output, filename), fullPage: true}); record.screenshots.push(filename);
    };
    const en = new URL(this.site ? 'modules/to-html/demo/' : './', this.base);
    const fr = new URL(this.site ? 'fr/modules/to-html/demo/' : 'fr/', this.base);
    try {
      await page.goto(en.href);
      await page.locator('.demo-sample').first().waitFor();
      await page.waitForFunction(() => document.querySelector('[data-demo-root]')?.getAttribute('aria-busy') === 'false' && document.querySelector('.demo-result-frame'));
      const assetBase = new URL(await page.locator('[data-demo-root]').getAttribute('data-demo-base'), en);
      const galleryBase = new URL('gallery/', assetBase);
      const manifest = await (await context.request.get(new URL('gallery-manifest.json', galleryBase).href)).json();
      check('Eleven real PDF examples are available, including a LaTeX MathML structure example', manifest.cases.length === 11
        && manifest.cases.some(sample => sample.id === 'mathml-se') && await page.locator('.demo-sample').count() === 11);
      check('No PHP runtime is fetched just to browse the gallery', !requests.some(item => /\.wasm(?:\.gz)?$|application\.zip/.test(item.url)));
      check('Every gallery card offers its own source PDF download', await page.locator('.demo-sample-download[download]').count() === manifest.cases.length);
      await page.getByRole('button', {name: 'See the result', exact: true}).click();
      check('The explicit result shortcut moves keyboard focus to the visible result heading', await this.resultFocused(page));
      for (const sample of manifest.cases) {
        await page.locator('[data-sample="' + sample.id + '"]').click();
        await page.waitForFunction(id => document.querySelector('[data-sample="' + id + '"]')?.getAttribute('aria-pressed') === 'true'
          && document.querySelector('[data-demo-root]')?.getAttribute('aria-busy') === 'false', sample.id);
        check(sample.id + ': choosing an example reveals its result and moves keyboard focus', await this.resultFocused(page));
        const frame = page.frameLocator('iframe[title="Derived HTML"]');
        for (const tag of sample.expected?.tags || []) await frame.locator(tag).first().waitFor();
        check(sample.id + ': expected semantic elements survive real PDF reading');
        const imageInfo = await page.locator('.demo-pdf-pages img').evaluateAll(async images => {
          await Promise.all(images.map(image => image.decode()));
          return images.map(image => ({complete: image.complete, width: image.naturalWidth}));
        });
        check(sample.id + ': source PDF preview is rendered', imageInfo.length > 0 && imageInfo.every(image => image.complete && image.width > 10));
        const sandbox = await page.locator('iframe[title="Derived HTML"]').getAttribute('sandbox');
        check(sample.id + ': result iframe has the exact restricted permissions', sandbox === (sample.profile === 'reset' ? 'allow-scripts' : ''));
        if (sample.id === 'mathml') {
          const math = await frame.locator('math').evaluate(element => {
            const fraction = element.querySelector('mfrac');
            const a = fraction.children[0].getBoundingClientRect(), b = fraction.children[1].getBoundingClientRect();
            return {namespace: element.namespaceURI, numeratorAbove: a.bottom <= b.top + 2, width: element.getBoundingClientRect().width};
          });
          check('MathML uses its native namespace and stacked fraction layout', math.namespace === 'http://www.w3.org/1998/Math/MathML' && math.numeratorAbove && math.width > 0);
        }
        if (sample.id === 'mathml-se') await this.mathMlStructure(frame, check, record, 'gallery');
        if (sample.profile === 'reset') {
          const field = frame.locator('input[name="Name"]');
          assert.equal(await field.inputValue(), 'Grace Hopper');
          await field.fill('A visitor');
          await frame.locator('select[name="Language"]').selectOption('fr');
          await frame.locator('[data-pdf-form-action="ResetForm"]').click();
          await field.evaluate(element => { if (element.value !== 'Ada Lovelace') throw new Error('Reset did not restore the PDF default'); });
          check('The real reset runtime restores Name while preserving the unselected Language field', await frame.locator('select[name="Language"]').inputValue() === 'fr');
        }
        if (sample.id === 'signature') {
          const button = frame.locator('[popovertarget]'); await button.click();
          check('The signature popover opens without scripts', await frame.locator('[popover]').evaluate(element => element.matches(':popover-open')));
          check('The chosen-certificate status is integrity-verified, not PKI trust', await frame.locator('[data-pdf-signature-status="integrity-verified"]').count() > 0);
        }
        if (sample.id === 'apparences') {
          await this.widgetAppearances(page, frame, check, record);
        }
        await screenshot(sample.id);
        await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
        const expected = await (await context.request.get(new URL(sample.files.html.path, galleryBase).href)).text();
        assert.equal(await page.locator('.demo-code').textContent(), expected);
        check(sample.id + ': source defaults to the original layout', await page.locator('.demo-code').getAttribute('data-mode') === 'original'
          && await page.locator('.demo-source-token').count() === 0);
        await page.getByRole('button', {name: 'Readable view', exact: true}).click();
        assert.equal(await page.locator('.demo-code').textContent(), expected);
        check(sample.id + ': readable source preserves every character of the converter output', await page.locator('.demo-source-token').count() > 3);
        await page.getByRole('tab', {name: 'PDF structure', exact: true}).click();
        const inspection = await (await context.request.get(new URL(sample.files.inspection.path, galleryBase).href)).json();
        assert.equal(inspection.source.sha256, sample.files.pdf.sha256);
        check(sample.id + ': the independent original structure is available without loading WebAssembly',
          await page.locator('.demo-structure').count() === 1 && inspection.inspection.nodes.length > 0
          && (await page.locator('.demo-structure-source').textContent()).includes(inspection.source.sha256));
        record.structureInspection.gallery.push({id: sample.id, sourceSha256: inspection.source.sha256,
          snapshotSha256: crypto.createHash('sha256').update(JSON.stringify(inspection)).digest('hex'), nodes: inspection.inspection.nodes.length, passed: true});
        if (sample.id === 'mathml') {
          const inspectionDownload = await this.inspectionDownload(page);
          assert.deepEqual(inspectionDownload, inspection);
          check('Gallery inspection export retains the exact native Reader snapshot and PDF identity');
          await screenshot('structure-gallery');
        }
      }
      check('Exploring every gallery structure still fetches no PHP runtime', !requests.some(item => /\.wasm(?:\.gz)?$|application\.zip/.test(item.url)));
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      await this.sourcePresentation(page, assetBase, check, record);
      await this.structurePresentation(page, assetBase, check, record);
      const sampleLink = page.locator('.demo-sample-download').first();
      const sourceDownloadEvent = page.waitForEvent('download'); await sampleLink.click();
      const sourceDownload = await sourceDownloadEvent;
      const sourceBytes = await fs.readFile(await sourceDownload.path());
      check('A gallery source download returns the exact inventoried PDF', crypto.createHash('sha256').update(sourceBytes).digest('hex') === manifest.cases[0].files.pdf.sha256);
      const basic = manifest.cases.find(sample => sample.id === 'mathml');
      const pdf = await (await context.request.get(new URL(basic.files.pdf.path, galleryBase).href)).body();
      const expected = await (await context.request.get(new URL(basic.files.html.path, galleryBase).href)).text();
      const beforeUpload = requests.length;
      await page.locator('input[type=file]').setInputFiles({name: 'mathml.pdf', mimeType: 'application/pdf', buffer: pdf});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.textContent.includes('Conversion complete'), null, {timeout: 45000});
      check('A completed import reveals its result and focuses the heading', await this.resultFocused(page));
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      assert.equal(await page.locator('.demo-code').textContent(), expected);
      check('A user-selected PDF is actually converted in WebAssembly to the exact native HTML');
      check('Conversion sends no PDF bytes and uses only local GET assets', requests.slice(beforeUpload).every(request => !request.body && request.method === 'GET' && new URL(request.url).origin === this.base.origin));
      await page.getByRole('tab', {name: 'PDF structure', exact: true}).click();
      const nativeInspection = await (await context.request.get(new URL(basic.files.inspection.path, galleryBase).href)).json();
      const wasmInspection = await this.inspectionDownload(page);
      assert.deepEqual(wasmInspection, nativeInspection);
      check('WebAssembly inspection equals the independent native gallery snapshot, including references and associated files');
      record.structureInspection.nativeWasm = {id: basic.id, sourceSha256: nativeInspection.source.sha256,
        nativeSha256: crypto.createHash('sha256').update(JSON.stringify(nativeInspection)).digest('hex'),
        wasmSha256: crypto.createHash('sha256').update(JSON.stringify(wasmInspection)).digest('hex'), passed: true};
      await screenshot('structure-wasm');
      await page.getByRole('tab', {name: 'Source PDF', exact: true}).click();
      check('Imported source remains available with an explicit reader action', await page.locator('.demo-source-file').count() === 1
        && (await page.locator('.demo-source-file').textContent()).includes('mathml.pdf') && await page.locator('.demo-source-file iframe').count() === 0);
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      const downloadEvent = page.waitForEvent('download'); await page.getByRole('button', {name: 'Download HTML + assets', exact: true}).click();
      const download = await downloadEvent; const zip = unzipSync(await fs.readFile(await download.path()));
      assert.equal(Buffer.from(zip['document.html']).toString(), expected);
      check('Downloaded ZIP contains exact HTML and explicit diagnostics', !!zip['diagnostics.json']);
      const structureSample = manifest.cases.find(sample => sample.id === 'mathml-se');
      const structurePdf = await (await context.request.get(new URL(structureSample.files.pdf.path, galleryBase).href)).body();
      const structureHtml = await (await context.request.get(new URL(structureSample.files.html.path, galleryBase).href)).text();
      await page.locator('input[type=file]').setInputFiles({name: 'mathml-se.pdf', mimeType: 'application/pdf', buffer: structurePdf});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.textContent.includes('Conversion complete'), null, {timeout: 45000});
      await this.mathMlStructure(page.frameLocator('iframe[title="Derived HTML"]'), check, record, 'wasm-import');
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      assert.equal(await page.locator('.demo-code').textContent(), structureHtml);
      check('The LaTeX PDF with MathML structure converts in WebAssembly to the exact native HTML');
      await screenshot('wasm-mathml-se');
      await this.imageImports(page, context, manifest, galleryBase, requests, check, screenshot, record);
      await this.photographImports(page, requests, check, screenshot, record);
      const untagged = this.untaggedPdf();
      await page.locator('input[type=file]').setInputFiles({name: 'readable-untagged.pdf', mimeType: 'application/pdf', buffer: untagged});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true', null, {timeout: 45000});
      check('A readable untagged PDF keeps its inspection when HTML derivation refuses it',
        (await page.locator('.demo-status').textContent()).includes('The PDF was inspected')
        && await page.locator('.demo-structure').count() === 1
        && await page.getByRole('button', {name: 'Download HTML + assets', exact: true}).isDisabled());
      const untaggedInspection = await this.inspectionDownload(page);
      assert.equal(untaggedInspection.inspection.document.tagged, false);
      assert.equal(untaggedInspection.inspection.pages.length, 1);
      assert.equal(untaggedInspection.inspection.nodes.length, 0);
      assert.equal(untaggedInspection.source.sha256, crypto.createHash('sha256').update(untagged).digest('hex'));
      const originalDownloadEvent = page.waitForEvent('download'); await page.getByRole('button', {name: 'Download PDF', exact: true}).first().click();
      assert.deepEqual(await fs.readFile(await (await originalDownloadEvent).path()), untagged);
      check('A rejected HTML conversion preserves the byte-exact original PDF, page references and explicit empty structure');
      record.structureInspection.untagged = {sourceSha256: untaggedInspection.source.sha256, htmlRejected: true,
        originalUnchanged: true, nodes: untaggedInspection.inspection.nodes.length, pages: untaggedInspection.inspection.pages.length, passed: true};
      await page.getByRole('tab', {name: 'HTML result', exact: true}).click();
      check('A refused HTML conversion shows its reason without inventing an HTML preview', await page.locator('.demo-workspace iframe').count() === 0
        && (await page.locator('.demo-panels').textContent()).includes('HTML conversion could not finish'));
      await page.getByRole('tab', {name: 'PDF structure', exact: true}).click(); await screenshot('structure-untagged');
      const hostileFixture = path.resolve(__dirname, '../vendor/pdftoolkit/pdf-reader/tests/Fixtures/inspection/classic.pdf');
      const hostilePdf = await fs.readFile(hostileFixture);
      const fixtureInventory = JSON.parse(await fs.readFile(path.join(path.dirname(hostileFixture), 'manifest.json'), 'utf8'));
      assert.equal(crypto.createHash('sha256').update(hostilePdf).digest('hex'), fixtureInventory.fixtures['classic.pdf'].sha256);
      const hostileRequestStart = requests.length;
      await page.locator('input[type=file]').setInputFiles({name: 'private-hostile-inspection.pdf', mimeType: 'application/pdf', buffer: hostilePdf});
      await page.waitForFunction(() => document.querySelector('[data-demo-root]')?.getAttribute('aria-busy') === 'false', null, {timeout: 45000});
      await page.getByRole('tab', {name: 'PDF structure', exact: true}).click();
      const hostileSnapshot = await this.inspectionDownload(page);
      assert.equal(hostileSnapshot.inspection.associatedFiles.length, 4);
      assert.ok(hostileSnapshot.inspection.associatedFiles.some(file => file.filename === '<script>alert(1)</script>.txt'));
      assert.ok(hostileSnapshot.inspection.nodes.some(node => node.reference?.generation === 7));
      assert.ok(JSON.stringify(hostileSnapshot).includes('9007199254740993'));
      check('The real hostile PDF preserves attachment names, generation numbers and integers beyond JavaScript precision', true);
      await page.locator('.demo-structure-collection > summary').filter({hasText: /^Associated files/}).click();
      await page.locator('.demo-structure-record > summary').filter({hasText: '<script>alert(1)</script>.txt'}).waitFor();
      check('Real PDF actions, external streams and hostile attachment names stay inert during inspection',
        (await page.locator('.demo-structure').textContent()).includes('<script>alert(1)</script>.txt')
        && await page.locator('.demo-structure script,.demo-structure iframe,.demo-structure img,.demo-structure a').count() === 0
        && requests.slice(hostileRequestStart).every(request => request.method === 'GET' && !request.body
          && new URL(request.url).origin === this.base.origin && !request.url.includes('inspection-must-not') && !request.url.includes('private-hostile')));
      record.structureInspection.hostile = {sourceSha256: hostileSnapshot.source.sha256, associatedFiles: hostileSnapshot.inspection.associatedFiles.length,
        generationPreserved: true, largeIntegerPreserved: true, inert: true, localGetRequestsOnly: true, passed: true};
      await screenshot('structure-hostile-pdf');
      await page.locator('input[type=file]').setInputFiles({name: 'private-name-never-sent.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\ninvalid')});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true', null, {timeout: 45000});
      check('Malformed input produces an explicit error, with no stale success preview', await page.locator('.demo-workspace iframe').count() === 0);
      const malformedStatus = await page.locator('.demo-status').textContent();
      check('A malformed PDF is described as damaged, not as a file that is not a PDF',
        malformedStatus.includes('This PDF is damaged') && !malformedStatus.includes('does not appear to be a PDF'));
      check('The private filename is never included in a request', !requests.some(request => request.url.includes('private-name-never-sent') || request.body?.includes('private-name-never-sent')));
      await page.locator('input[type=file]').setInputFiles({name: 'too-large.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(8 * 1024 * 1024 + 1, 32)});
      check('Oversize input is refused before conversion', (await page.locator('.demo-status').textContent()).includes('8 MiB'));
      const refusedWorkspaces = [await page.locator('.demo-workspace').textContent()];
      await page.locator('input[type=file]').setInputFiles({name: 'private-notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('Plain text without a PDF header')});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.textContent.includes('does not appear to be a PDF'));
      refusedWorkspaces.push(await page.locator('.demo-workspace').textContent());
      check('An import refused before conversion does not keep announcing a conversion in progress',
        refusedWorkspaces.every(text => text === 'Choose an example or a tagged PDF to begin.'));
      await page.route('**/assets/conversion-worker.js', async route => { await new Promise(resolve => setTimeout(resolve, 500)); await route.continue().catch(() => {}); });
      await page.locator('input[type=file]').setInputFiles({name: 'cancel.pdf', mimeType: 'application/pdf', buffer: pdf});
      await page.getByRole('button', {name: 'Cancel', exact: true}).click();
      check('Cancellation terminates the pending job and clears busy state', (await page.locator('.demo-status').textContent()).includes('cancelled') && await page.locator('[data-demo-root]').getAttribute('aria-busy') === 'false');
      await page.unroute('**/assets/conversion-worker.js');
      await page.getByRole('button', {name: 'Clear my file', exact: true}).click();
      check('Clear removes the file and result from the interface', await page.locator('input[type=file]').evaluate(element => element.files.length === 0));
      await this.raceChecks(context, en, assetBase, pdf, check);
      await this.inspectionLifecycleChecks(context, en, pdf, nativeInspection, expected, check, record);
      await this.startupVocabularyChecks(page, assetBase, check, record);
      await this.startupChecks(context, en, fr, pdf, check, record, name);
      await this.capabilityChecks(context, en, fr, pdf, check, record);
      await this.runtimeFallbackChecks(context, en, pdf, expected, check, record);
      await this.startupTimeoutChecks(context, en, pdf, check, record);
      await this.welshBrowserCheck(browser, en, pdf, check, record, name);
      await this.disabledWebAssemblyCheck(type, en, fr, pdf, check, record, name);
      const isolation = await page.evaluate(async moduleUrl => {
        const {PreviewDocument} = await import(moduleUrl);
        const urls = [];
        const preview = new PreviewDocument({html: '<html><head><base href="https://example.invalid/"></head><body onload="parent.__leaked=1"><script>parent.__leaked=1</script><a href="https://example.invalid/private">outside</a><img src="https://example.invalid/pixel"><iframe src="https://example.invalid/"></iframe><form action="https://example.invalid/"><button formaction="https://example.invalid/">Send</button></form></body></html>', assets: [], trustedReset: false}, urls).build();
        const doc = new DOMParser().parseFromString(preview, 'text/html');
        let expansionRejected = false;
        try {
          new PreviewDocument({html: '<html><body>' + '<img src="large.png">'.repeat(128) + '</body></html>',
            assets: [{filename: 'large.png', mediaType: 'image/png', bytes: new Uint8Array(256 * 1024)}], trustedReset: false}, []).build();
        } catch (error) { expansionRejected = error.code === 'preview_limit'; }
        return {scripts: doc.querySelectorAll('script,iframe,base,[onload],[action],[formaction]').length, remote: [...doc.querySelectorAll('[href],[src]')].some(element => /https?:/.test(element.getAttribute('href') || element.getAttribute('src'))), csp: doc.querySelector('meta[http-equiv]').content, expansionRejected};
      }, new URL('app.js', assetBase).href);
      check('Preview isolation strips active elements, remote navigation and submission URLs', isolation.scripts === 0 && !isolation.remote && isolation.csp.includes("connect-src 'none'"));
      check('Repeated embedded assets cannot expand the preview beyond its memory budget', isolation.expansionRejected);
      await page.goto(fr.href);
      await page.locator('.demo-result-frame').first().waitFor();
      check('The French interface includes translated upload and inspection controls', await page.getByRole('button', {name: 'Choisir un PDF', exact: true}).count() === 1 && await page.getByRole('tab', {name: 'Code HTML', exact: true}).count() === 1);
      await page.getByRole('button', {name: 'Voir le résultat', exact: true}).click();
      check('The French result shortcut focuses its visible result', await this.resultFocused(page));
      await screenshot('fr-desktop');
      await page.getByRole('tab', {name: 'Comparer', exact: true}).focus(); await page.keyboard.press('ArrowRight');
      check('Tabs support keyboard arrow navigation', await page.getByRole('tab', {name: 'Résultat HTML', exact: true}).getAttribute('aria-selected') === 'true');
      await page.setViewportSize({width: 390, height: 844});
      await page.getByRole('tab', {name: 'Comparer', exact: true}).click();
      check('The mobile page fits the viewport without horizontal scrolling', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await screenshot('fr-mobile');
      await page.getByRole('tab', {name: 'Structure PDF', exact: true}).click();
      const disclosure = page.locator('.demo-structure-branch > summary').first();
      await disclosure.focus(); await page.keyboard.press('Enter');
      check('The French structure tree opens its native disclosure with the keyboard', await disclosure.evaluate(element => element.parentElement.open));
      await page.locator('.demo-structure-select').first().click();
      check('Selecting original properties transfers focus to their heading', await page.locator('.demo-structure-detail h4').evaluate(element => element === document.activeElement));
      check('The original structure and raw properties fit a mobile viewport', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      record.structureInspection.keyboardMobile = {width: 390, keyboardDisclosure: true, detailsFocus: true, noHorizontalOverflow: true, passed: true};
      await screenshot('structure-fr-mobile');
      check('Application scripts produce no uncaught browser errors', errors.length === 0);
      record.requests = requests.length;
      record.passed = true;
    } catch (error) {
      record.failure = {
        message: error.message,
        status: await page.locator('.demo-status').textContent().catch(() => null),
        busy: await page.locator('[data-demo-root]').getAttribute('aria-busy').catch(() => null),
        pageErrors: errors,
      };
      await screenshot('failure').catch(() => {});
      throw error;
    } finally { await browser.close(); }
  }
  async resultFocused(page) {
    return page.locator('.demo-workspace h3').evaluate(heading => {
      const bounds = heading.getBoundingClientRect();
      return document.activeElement === heading && bounds.top >= 0 && bounds.bottom <= innerHeight;
    });
  }
  async mathMlStructure(frame, check, record, source) {
    await frame.locator('math').first().waitFor();
    const geometry = await frame.locator('body').evaluate(body => {
      const rect = element => { const {top, bottom, left, right, width, height} = element.getBoundingClientRect(); return {top, bottom, left, right, width, height}; };
      return {
        maths: [...body.querySelectorAll('math')].map(element => ({namespace: element.namespaceURI, id: element.id, text: element.textContent, display: element.getAttribute('display') || 'inline', computedDisplay: getComputedStyle(element).display, ...rect(element)})),
        fractions: [...body.querySelectorAll('mfrac')].map(element => [...element.children].map(rect)),
        powers: [...body.querySelectorAll('msup')].map(element => [...element.children].map(rect)),
        rows: [...body.querySelectorAll('mtable mtr')].map(element => [...element.children].map(rect)),
      };
    });
    record.mathMlStructure ??= [];
    record.mathMlStructure.push({source, geometry});
    assert.deepEqual(geometry.maths.map(math => math.id), ['ID.016', 'ID.030', 'ID.055']);
    assert.deepEqual(geometry.maths.map(math => math.text), ['𝑥2+12', '𝐸=𝑚𝑐2+12', '(1234)']);
    assert.deepEqual(geometry.maths.map(math => math.display), ['inline', 'block', 'block']);
    check('LaTeX MathML retains original structure IDs, Unicode tokens and inline/display modes');
    check('LaTeX MathML structure preserves three native math elements', geometry.maths.length === 3
      && geometry.maths.every(math => math.namespace === 'http://www.w3.org/1998/Math/MathML' && math.width > 0));
    check('Inline and display MathML structure render superscripts and stacked fractions', geometry.fractions.length === 2
      && geometry.fractions.every(([a, b]) => a.bottom <= b.top + 2) && geometry.powers.length === 2
      && geometry.powers.every(([base, power]) => power.bottom < base.bottom - 1 && power.height < base.height && power.right > base.right));
    check('LaTeX MathML matrix retains two rows and two columns', geometry.rows.length === 2
      && geometry.rows.every(row => row.length === 2 && row[0].right <= row[1].left + 2)
      && geometry.rows[0].every((cell, column) => cell.bottom <= geometry.rows[1][column].top + 0.5
        && Math.abs((cell.left + cell.right) / 2 - (geometry.rows[1][column].left + geometry.rows[1][column].right) / 2) < 1));
  }
  async sourcePresentation(page, assetBase, check, record) {
    const original = await page.locator('.demo-code').textContent();
    await page.getByRole('button', {name: 'Original source', exact: true}).click();
    check('Original source view preserves exact text without visual token wrappers', await page.locator('.demo-code').textContent() === original
      && await page.locator('.demo-source-token').count() === 0);
    await page.getByRole('button', {name: 'Readable view', exact: true}).click();
    const evidence = await page.evaluate(async moduleUrl => {
      const {HtmlSourceView, PreviewDocument, BrowserConverter} = await import(moduleUrl);
      const source = '<!doctype html><html><head><style>p::before{content:"<literal>"}</style></head><body><!-- exact > comment --><p title="1 > 0">A <em>mixed</em> sentence.</p><math xmlns="http://www.w3.org/1998/Math/MathML"><mo> + </mo><mtext> a  b\n c </mtext><mi>x</mi></math><pre> a\n b\tc </pre><script>window.sourceExecuted=true</script></body></html>';
      const copy = {codeHelp: '', readableCode: 'Readable view', originalCode: 'Original source', copy: 'Copy HTML', copied: 'Copied', codeLimit: 'Limit'};
      const view = new HtmlSourceView(source, copy), container = view.render();
      const originalByDefault = view.code.dataset.mode === 'original' && view.code.textContent === source && !view.code.children.length;
      view.show('readable');
      container.className = 'demo-app'; container.style.position = 'fixed'; container.style.left = '-10000px'; document.body.append(container);
      const code = container.querySelector('.demo-code');
      const selection = document.getSelection(), range = document.createRange(); range.selectNodeContents(code); selection.removeAllRanges(); selection.addRange(range);
      const copyEvent = new ClipboardEvent('copy', {clipboardData: new DataTransfer(), bubbles: true, cancelable: true}); code.dispatchEvent(copyEvent);
      const copied = copyEvent.clipboardData.getData('text/plain'); selection.removeAllRanges();
      const artifact = html => ({html, assets: [], trustedReset: false});
      const preview = new PreviewDocument(artifact(source), []).build();
      const after = new PreviewDocument(artifact(code.textContent), []).build();
      const math = new DOMParser().parseFromString(after, 'text/html');
      const preserved = code.textContent === source, tokens = code.children.length, visualLines = getComputedStyle(code.firstElementChild).display === 'block';
      const limited = new HtmlSourceView('x'.repeat(1024 * 1024 + 1), copy); limited.render(); limited.show('readable');
      const limits = !limited.notice.hidden && limited.code.textContent.length === 1024 * 1024 + 1 && !limited.code.children.length;
      container.remove();
      const cleanup = [];
      for (const failure of ['identifier', 'constructor', 'postMessage', 'messageerror']) {
        let terminated = 0;
        const worker = {terminate() { terminated++; }, postMessage() { if (failure === 'postMessage') throw new Error('private implementation detail'); }};
        const converter = new BrowserConverter(new URL('./', moduleUrl), () => {},
          () => { if (failure === 'constructor') throw new Error('private implementation detail'); return worker; },
          () => { if (failure === 'identifier') throw new Error('private implementation detail'); return 'test-identifier'; });
        const result = converter.convert('private.pdf', new Uint8Array([1]));
        if (failure === 'messageerror') { worker.onmessageerror(); worker.onerror(); }
        const error = await result.catch(error => error);
        cleanup.push(error.code === 'engineError' && !error.message.includes('private') && converter.worker === null && converter.timer === null && converter.reject === null && terminated === (['identifier', 'constructor'].includes(failure) ? 0 : 1));
      }
      return {originalByDefault, preserved, copiedExactly: copied === source, tokens, visualLines, samePreview: preview === after,
        operator: math.querySelector('mo').textContent, mathText: math.querySelector('mtext').textContent,
        noExecution: !window.sourceExecuted, limits, cleanup};
    }, new URL('app.js', assetBase).href);
    check('HTML source opens in its original layout and formatting remains optional', evidence.originalByDefault);
    check('Readable HTML adds visual layout while preserving literal text and MathML whitespace', evidence.preserved && evidence.tokens > 10
      && evidence.visualLines && evidence.samePreview && evidence.operator === ' + ' && evidence.mathText === ' a  b\n c ');
    check('Copying a selection preserves source characters without visual line breaks', evidence.copiedExactly);
    check('Source inspection never executes embedded markup and bounds visual formatting', evidence.noExecution && evidence.limits);
    check('Missing identifier capability, Worker construction, transfer and deserialization failures release resources exactly once', evidence.cleanup.every(Boolean));
    record.sourcePresentation = evidence;
  }
  async inspectionDownload(page) {
    const event = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Download inspection JSON', exact: true}).click();
    return JSON.parse(await fs.readFile(await (await event).path(), 'utf8'));
  }
  async inspectionLifecycleChecks(context, url, pdf, inspection, html, check, record) {
    for (const scenario of ['cancel', 'timeout', 'inspection-error']) {
      const page = await context.newPage();
      try {
        await page.addInitScript(({inspection, html, scenario}) => {
          window.inspectionWorkers = [];
          window.Worker = class {
            constructor() { this.terminated = 0; window.inspectionWorkers.push(this); }
            terminate() { this.terminated++; }
            postMessage(message) {
              this.message = message;
              queueMicrotask(() => {
                this.onmessage({data: {type: 'progress', id: message.id, stage: 'inspecting', variant: 'asyncify'}});
                this.onmessage({data: scenario === 'inspection-error'
                  ? {type: 'inspection-error', id: message.id, error: {code: 'resource_limit'}}
                  : {type: 'inspection', id: message.id, inspection}});
                this.onmessage({data: {type: 'progress', id: message.id, stage: 'converting', variant: 'asyncify'}});
                if (scenario === 'inspection-error') this.onmessage({data: {type: 'result', id: message.id, result: {html, assets: [], diagnostics: []}}});
              });
            }
            late() { this.onmessage({data: {type: 'inspection', id: this.message.id, inspection}}); }
          };
        }, {inspection, html, scenario});
        if (scenario === 'timeout') await page.clock.install();
        await page.goto(url.href);
        await page.locator('.demo-sample').first().waitFor();
        await page.locator('input[type=file]').setInputFiles({name: 'inspection-lifecycle.pdf', mimeType: 'application/pdf', buffer: pdf});
        if (scenario === 'inspection-error') {
          await page.waitForFunction(() => document.querySelector('.demo-status')?.textContent.includes('Conversion complete'));
          await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
          assert.equal(await page.locator('.demo-code').textContent(), html);
          await page.getByRole('tab', {name: 'PDF structure', exact: true}).click();
          check('An inspection-specific failure does not discard successful HTML conversion', (await page.locator('.demo-panels').textContent()).includes('Structure inspection is unavailable'));
        } else {
          await page.locator('.demo-structure').waitFor();
          if (scenario === 'cancel') await page.getByRole('button', {name: 'Cancel', exact: true}).click();
          else await page.clock.fastForward(30001);
          await page.waitForFunction(() => document.querySelector('[data-demo-root]')?.getAttribute('aria-busy') === 'false');
          assert.deepEqual(await this.inspectionDownload(page), inspection);
          check(scenario + ': the visible inspection and original PDF survive a stopped HTML conversion',
            await page.getByRole('button', {name: 'Download HTML + assets', exact: true}).isDisabled()
            && await page.locator('.demo-workspace h3').textContent() === 'inspection-lifecycle.pdf'
            && await page.evaluate(() => window.inspectionWorkers[0].terminated === 1));
        }
        await page.getByRole('button', {name: 'Clear my file', exact: true}).click();
        await page.evaluate(() => window.inspectionWorkers[0].late());
        check(scenario + ': clearing the file prevents a late inspection from restoring private data', await page.locator('.demo-workspace h3').count() === 0
          && await page.locator('.demo-structure').count() === 0 && await page.locator('input[type=file]').evaluate(element => element.files.length === 0));
        record.structureInspection.lifecycle.push({scenario, retainedIndependentResult: true, cleared: true, staleIgnored: true, passed: true});
      } finally { await page.close(); }
    }
  }
  untaggedPdf() {
    const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << >> /Contents 4 0 R >>', '<< /Length 0 >>\nstream\n\nendstream'];
    let bytes = '%PDF-1.7\n'; const offsets = [];
    for (const [index, object] of objects.entries()) { offsets.push(Buffer.byteLength(bytes)); bytes += (index + 1) + ' 0 obj\n' + object + '\nendobj\n'; }
    const xref = Buffer.byteLength(bytes); bytes += 'xref\n0 5\n0000000000 65535 f \n';
    for (const offset of offsets) bytes += String(offset).padStart(10, '0') + ' 00000 n \n';
    return Buffer.from(bytes + 'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  }
  async structurePresentation(page, assetBase, check, record) {
    const evidence = await page.evaluate(async moduleUrl => {
      const {PdfInspection, PdfStructureView, BrowserConverter} = await import(moduleUrl);
      const t = new Proxy({}, {get: (_, key) => String(key)});
      const hostile = '<img src="https://example.invalid/leak" onerror="window.structureExecuted=true"><script>window.structureExecuted=true</script>';
      const name = value => ({type: 'name', preview: '/' + value, hex: '41', byteLength: 1, truncated: false});
      const wrapper = {
        source: {sha256: 'a'.repeat(64), bytes: 10},
        inspection: {schemaVersion: 1, document: {tagged: true, version: '1.7'}, pages: [], roots: ['root'],
          nodes: [{id: 'root', parentId: null, kind: 'element', reference: {number: '9', generation: 0}, role: name(hostile), namespace: null,
            page: {number: 1, reference: {number: '3', generation: 0}, inherited: false}, mcid: null, objectReference: null,
            properties: {type: 'dictionary', entries: [{key: name('URI'), value: {type: 'string', preview: hostile, hex: '41', byteLength: 1, truncated: false}},
              {key: name('A'), value: {type: 'reference', reference: {number: '12', generation: 0}, target: 'obj-12-0'}}], truncated: false}, children: ['child']},
            {id: 'child', parentId: 'root', kind: 'mcid', reference: null, role: null, namespace: null, page: null, mcid: '7', objectReference: null, properties: {type: 'integer', value: '7'}, children: []}],
          objects: [{id: 'obj-12-0', reference: {number: '12', generation: 0}, status: 'available', value: {type: 'name', preview: hostile, hex: '41', byteLength: 1, truncated: false}}],
          roleMappings: [{owner: 'document', namespace: null, source: name(hostile), target: name('P')}],
          associatedFiles: [{id: 'file-1', owner: 'root', reference: {number: '15', generation: 0}, filename: hostile, relationship: 'Supplement', properties: {type: 'dictionary', entries: [], truncated: false}, embeddedStreams: []}],
          diagnostics: [{code: 'test-omission', message: hostile, nodeId: 'root', reference: null}], truncated: true},
      };
      let exported;
      const view = new PdfStructureView(wrapper, t, value => { exported = JSON.parse(value); });
      const container = view.render(); container.classList.add('demo-app'); document.body.append(container);
      const literal = container.textContent.includes(hostile);
      container.querySelector('.demo-structure .demo-actions button')?.click();
      // The root itself carries .demo-structure, so its direct action is selected here.
      container.querySelector('.demo-actions button').click();
      for (const summary of container.querySelectorAll('.demo-structure-overview > details > summary')) summary.click();
      await new Promise(resolve => setTimeout(resolve, 0));
      const objectButton = [...container.querySelectorAll('.demo-structure-detail button')].find(button => button.textContent.includes('12 0 R'));
      objectButton.click();
      const referenceResolved = container.querySelector('.demo-structure-detail h4').textContent.includes('12 0 R')
        && container.querySelector('.demo-structure-detail pre').textContent.includes(hostile.replaceAll('"', '\\"'));
      const inert = !container.querySelector('img,script,iframe,a,[href],[src],[onerror]') && !window.structureExecuted;
      const partial = container.querySelector('.demo-structure-warning').textContent === 'structurePartial';
      const exportedExactly = JSON.stringify(exported) === JSON.stringify(wrapper);
      container.remove();
      const many = structuredClone(wrapper); many.inspection.truncated = false; many.inspection.roots = []; many.inspection.nodes = [];
      for (let index = 0; index < 2005; index++) {
        const node = structuredClone(wrapper.inspection.nodes[1]); node.id = 'node-' + index; node.parentId = null;
        many.inspection.nodes.push(node); many.inspection.roots.push(node.id);
      }
      const bounded = new PdfStructureView(many, t).render(); document.body.append(bounded);
      const progressive = bounded.querySelectorAll('.demo-structure-node').length === 50;
      for (let index = 0; index < 45; index++) bounded.querySelector('.demo-structure-tree-pane .demo-structure-more')?.click();
      const boundedRows = bounded.querySelectorAll('.demo-structure-node').length === 2000
        && !bounded.querySelector('.demo-structure-tree-pane > .demo-structure-warning').hidden;
      bounded.remove();
      const excessive = structuredClone(wrapper); excessive.inspection.document.large = 'x'.repeat(8 * 1024 * 1024 + 1);
      let excessiveRejected = false; try { new PdfInspection(excessive); } catch { excessiveRejected = true; }
      const unknown = structuredClone(wrapper); unknown.inspection.schemaVersion = 99;
      let unknownRejected = false; try { new PdfInspection(unknown); } catch { unknownRejected = true; }
      const nested = structuredClone(wrapper);
      let value = {type: 'integer', value: '1'};
      for (let depth = 0; depth < 48; depth++) value = {type: 'dictionary', entries: [{key: name('Nested'), value}], truncated: false};
      nested.inspection.document.nested = value;
      const supportedDepth = new PdfInspection(nested).snapshot.document.nested.type === 'dictionary';
      for (let depth = 0; depth < 100; depth++) value = {type: 'dictionary', entries: [{key: name('Nested'), value}], truncated: false};
      nested.inspection.document.nested = value;
      let excessiveDepthRejected = false; try { new PdfInspection(nested); } catch { excessiveDepthRejected = true; }
      const lifecycle = [];
      for (const ending of ['error', 'cancel', 'timeout', 'result']) {
        let terminated = 0, current = null, deliveries = 0, timeout;
        const originalTimer = window.setTimeout;
        const worker = {terminate() { terminated++; }, postMessage() {}};
        const converter = new BrowserConverter(new URL('./', moduleUrl), () => {}, () => worker, () => 'inspection-job');
        if (ending === 'timeout') window.setTimeout = callback => { timeout = callback; return 1; };
        const result = converter.convert('private-inspection.pdf', new Uint8Array([1]), value => { current = value; deliveries++; });
        window.setTimeout = originalTimer;
        worker.onmessage({data: {type: 'inspection', id: 'previous-job', inspection: {invalid: true}}});
        worker.onmessage({data: {type: 'progress', id: 'inspection-job', stage: 'inspecting', variant: 'asyncify'}});
        worker.onmessage({data: {type: 'inspection', id: 'inspection-job', inspection: wrapper}});
        if (ending === 'cancel') converter.cancel();
        else if (ending === 'timeout') timeout();
        else worker.onmessage({data: {type: ending, id: 'inspection-job', error: {code: 'untagged_pdf'}, result: {html: 'ok'}}});
        const outcome = await result.catch(error => error);
        worker.onmessage({data: {type: 'inspection', id: 'inspection-job', inspection: {late: true}}});
        lifecycle.push(deliveries === 1 && current === wrapper && terminated === 1 && converter.worker === null
          && (ending === 'result' ? outcome.result.html === 'ok' : outcome.code === ({error: 'untagged_pdf', cancel: 'cancelled', timeout: 'timeout'})[ending]));
      }
      return {literal, inert, partial, referenceResolved, exportedExactly, progressive, boundedRows, excessiveRejected, unknownRejected, supportedDepth, excessiveDepthRejected, lifecycle};
    }, new URL('app.js', assetBase).href);
    check('PDF names, strings, role mappings and attachment names remain inert text', evidence.literal && evidence.inert);
    check('Original object references navigate only to the captured object snapshot', evidence.referenceResolved);
    check('Partial inspection is explicit and exported JSON preserves every captured value', evidence.partial && evidence.exportedExactly);
    check('The structure interface renders progressively and bounds DOM rows and transport size', evidence.progressive && evidence.boundedRows && evidence.excessiveRejected && evidence.unknownRejected);
    check('Typed dictionaries retain the Reader depth allowance while excessive transport nesting is rejected', evidence.supportedDepth && evidence.excessiveDepthRejected);
    check('Inspection survives conversion errors, cancellation and timeout while stale Worker messages are ignored', evidence.lifecycle.every(Boolean));
    record.structurePresentation = evidence;
  }
  async widgetAppearances(page, frame, check, record) {
    const iframe = page.locator('iframe[title="Derived HTML"]');
    const viewport = page.viewportSize();
    const geometry = () => iframe.evaluate(element => {
      const {top, bottom} = element.getBoundingClientRect();
      return {top, bottom, viewportHeight: innerHeight, scrollY};
    });
    const evidence = record.widgetAppearances = {passed: false};
    try {
      // A short viewport reproduces the off-screen parent in both hosting layouts.
      await page.setViewportSize({width: viewport.width, height: 200});
      await page.evaluate(() => window.scrollTo({top: 0, left: 0, behavior: 'instant'}));
      evidence.before = await geometry();
      check('Widget regression starts with its parent iframe outside the viewport',
        evidence.before.top >= evidence.before.viewportHeight || evidence.before.bottom <= 0);
      await iframe.scrollIntoViewIfNeeded();
      evidence.after = await geometry();
      check('The parent iframe is scrolled into view before interacting with its widget',
        evidence.after.top < evidence.after.viewportHeight && evidence.after.bottom > 0);
    } finally { await page.setViewportSize(viewport); }
    await iframe.scrollIntoViewIfNeeded();
    const button = frame.locator('button').first();
    await button.scrollIntoViewIfNeeded(); await page.mouse.move(0, 0);
    const normal = await button.screenshot(); await button.hover(); const hover = await button.screenshot();
    await page.mouse.down(); const pressed = await button.screenshot(); await page.mouse.up();
    check('Normal, hover and pressed widget appearances are visibly different',
      !normal.equals(hover) && !hover.equals(pressed) && !normal.equals(pressed));
    evidence.sha256 = Object.fromEntries(Object.entries({normal, hover, pressed})
      .map(([state, bytes]) => [state, crypto.createHash('sha256').update(bytes).digest('hex')]));
    evidence.passed = true;
  }
  async imageImports(page, context, manifest, galleryBase, requests, check, screenshot, record) {
    record.imageCodecs = [];
    for (const id of ['jpeg', 'jpeg2000', 'jbig2']) {
      const sample = manifest.cases.find(item => item.id === id);
      assert.ok(sample && sample.profile === 'basic' && sample.capabilities.includes('pure-php-image-codecs'));
      const pdf = await (await context.request.get(new URL(sample.files.pdf.path, galleryBase).href)).body();
      const html = await (await context.request.get(new URL(sample.files.html.path, galleryBase).href)).text();
      const requestStart = requests.length;
      const started = performance.now();
      const conversion = {id, startedAt: new Date().toISOString(), passed: false};
      record.imageCodecs.push(conversion);
      await page.locator('input[type=file]').setInputFiles({name: id + '.pdf', mimeType: 'application/pdf', buffer: pdf});
      try {
        await page.waitForFunction(() => {
          const status = document.querySelector('.demo-status');
          return status?.dataset.error === 'true' || status?.textContent.includes('Conversion complete');
        }, null, {timeout: 45000});
      } finally {
        conversion.elapsedMs = Math.round(performance.now() - started);
        conversion.status = await page.locator('.demo-status').textContent();
        conversion.error = await page.locator('.demo-status').getAttribute('data-error') === 'true';
      }
      assert.ok(!conversion.error && conversion.status.includes('Conversion complete'),
        id + ': conversion must finish within the unchanged 30-second Worker budget: ' + conversion.status);
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      assert.equal(await page.locator('.demo-code').textContent(), html);
      check(id + ': real WebAssembly decoding produces byte-identical native HTML');
      const event = page.waitForEvent('download');
      await page.getByRole('button', {name: 'Download HTML + assets', exact: true}).click();
      const download = await event;
      const zip = unzipSync(await fs.readFile(await download.path()));
      assert.equal(Buffer.from(zip['document.html']).toString(), html);
      const hashes = [];
      for (const asset of sample.files.assets) {
        const expected = await (await context.request.get(new URL(asset.path, galleryBase).href)).body();
        const filename = asset.path.split('/').at(-1);
        assert.deepEqual(Buffer.from(zip[filename]), expected);
        hashes.push({filename, sha256: crypto.createHash('sha256').update(expected).digest('hex')});
      }
      check(id + ': downloaded PNG assets exactly match the independent native conversion');
      await page.getByRole('tab', {name: 'HTML result', exact: true}).click();
      const frame = page.frameLocator('iframe[title="Derived HTML"]');
      const pixels = await frame.locator('img').evaluate(async image => {
        await image.decode(); return {width: image.naturalWidth, height: image.naturalHeight};
      });
      const dimensions = id === 'jpeg2000' ? [160, 80] : [320, 160];
      check(id + ': browser displays the exact native decoded dimensions',
        pixels.width === dimensions[0] && pixels.height === dimensions[1]
        && pixels.width === sample.expected.image.width && pixels.height === sample.expected.image.height);
      check(id + ': no source bytes or filenames leave the page', requests.slice(requestStart).every(request => request.method === 'GET' && !request.body && new URL(request.url).origin === this.base.origin && !request.url.includes(id + '.pdf')));
      await screenshot('wasm-' + id);
      Object.assign(conversion, {nativeHtmlSha256: crypto.createHash('sha256').update(html).digest('hex'), assets: hashes, passed: true});
    }
  }
  async photographImports(page, requests, check, screenshot, record) {
    // Native references, checked by tests/image-conversion.php for the same filenames.
    const expected = {html: 'c7670823f3dd039d8890abd19d379ae59741568e676f4a4752002fe2bcf05fff', damaged: 'e55471601dba4dcda92c041a642c7be979107bedfe795740ef9cf6484936e13b'};
    const unreadable = 'An image could not be read and is replaced by a placeholder: ';
    const beyondBudget = unreadable + 'Decoded image samples exceed the cumulative source instructions budget.';
    const fixture = path.resolve(__dirname, 'Fixtures/import-images.pdf');
    const inventory = JSON.parse(await fs.readFile(path.resolve(__dirname, 'Fixtures/import-images.json'), 'utf8'));
    const pdf = await fs.readFile(fixture);
    assert.equal(crypto.createHash('sha256').update(pdf).digest('hex'), inventory.pdf.sha256);
    const [progressive, profiled, decoded, beyond] = inventory.images;
    const damaged = Buffer.from(pdf);
    damaged[inventory.damage.offset] = inventory.damage.value;
    record.photographs = [];
    const convert = async (name, bytes) => {
      const conversion = {name, startedAt: new Date().toISOString(), passed: false};
      record.photographs.push(conversion);
      const requestStart = requests.length, started = performance.now();
      await page.locator('input[type=file]').setInputFiles({name, mimeType: 'application/pdf', buffer: bytes});
      try {
        await page.waitForFunction(() => {
          const status = document.querySelector('.demo-status');
          return status?.dataset.error === 'true' || status?.textContent.includes('Conversion complete');
        }, null, {timeout: 45000});
      } finally {
        conversion.elapsedMs = Math.round(performance.now() - started);
        conversion.status = await page.locator('.demo-status').textContent();
        conversion.error = await page.locator('.demo-status').getAttribute('data-error') === 'true';
      }
      assert.ok(!conversion.error && conversion.status.includes('Conversion complete'), name + ': conversion must finish within the 30-second Worker budget: ' + conversion.status);
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      conversion.htmlSha256 = crypto.createHash('sha256').update(await page.locator('.demo-code').textContent()).digest('hex');
      await page.getByRole('tab', {name: /^Diagnostics \(\d+\)$/}).click();
      conversion.diagnostics = await page.locator('.demo-diagnostics li').evaluateAll(items => items.map(item => [item.querySelector('code').textContent, item.querySelector('p').textContent]));
      await page.getByRole('tab', {name: 'HTML result', exact: true}).click();
      const iframe = page.locator('iframe[title="Derived HTML"]');
      await iframe.scrollIntoViewIfNeeded();
      conversion.images = await page.frameLocator('iframe[title="Derived HTML"]').locator('img').evaluateAll(images => Promise.all(images.map(async image => {
        await image.decode();
        return {type: image.src.slice(5, image.src.indexOf(';')), naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight, width: image.getAttribute('width'), height: image.getAttribute('height')};
      })));
      conversion.followingText = await page.frameLocator('iframe[title="Derived HTML"]').locator('p').last().textContent();
      check(name + ': no source bytes or filenames leave the page', requests.slice(requestStart).every(request => request.method === 'GET' && !request.body && new URL(request.url).origin === this.base.origin && !request.url.includes(name)));
      return conversion;
    };

    const complete = await convert('import-images.pdf', pdf);
    assert.equal(complete.htmlSha256, expected.html);
    check('Photographic JPEG images: WebAssembly returns the exact native HTML');
    assert.deepEqual(complete.images.map(image => image.type), inventory.images.map(image => image.expectedMediaType));
    assert.deepEqual(complete.images.slice(0, 3).map(image => [image.naturalWidth, image.naturalHeight]), [progressive, profiled, decoded].map(image => [image.width, image.height]));
    check('A progressive JPEG with application bytes after its Adobe transform is reused and displayed by the browser');
    check('A JPEG with a colour profile is reused without that profile and displayed by the browser');
    check('A JPEG whose colours the PDF reverses is decoded into a PNG of the same dimensions');
    check('An image whose samples exceed the instruction budget keeps a placeholder with its display size',
      beyond.samples > inventory.instructionBudget && Number(complete.images[3].width) > 1 && Number(complete.images[3].height) > 1);
    const reported = conversion => conversion.diagnostics.filter(([code, message]) => code === 'source-interpretation' && message.startsWith(unreadable)).map(([, message]) => message);
    const placeholders = conversion => conversion.diagnostics.filter(([code]) => code === 'image-placeholder').length;
    assert.deepEqual(reported(complete), [beyondBudget]);
    check('Only the image beyond the budget is reported in the diagnostics', placeholders(complete) === 1);
    const event = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Download HTML + assets', exact: true}).click();
    const zip = unzipSync(await fs.readFile(await (await event).path()));
    const reused = Object.keys(zip).filter(filename => filename.endsWith('.jpg')).map(filename => crypto.createHash('sha256').update(Buffer.from(zip[filename])).digest('hex'));
    assert.deepEqual(reused.sort(), [progressive.expectedAsset.sha256, profiled.expectedAsset.sha256].sort());
    check('The downloaded JPEG files keep the bytes of their PDF image streams, the second without its profile segment');
    await screenshot('wasm-photographs');
    complete.passed = true;

    const partial = await convert('import-images-damaged.pdf', damaged);
    assert.equal(partial.htmlSha256, expected.damaged);
    check('A damaged image: WebAssembly returns the exact native HTML');
    assert.deepEqual(partial.images.map(image => image.type), [progressive.expectedMediaType, profiled.expectedMediaType, 'image/gif', 'image/gif']);
    check('A damaged image keeps a placeholder with its display size, beside the reused images',
      partial.images[2].width === complete.images[2].width && partial.images[2].height === complete.images[2].height && Number(partial.images[2].width) > 1);
    const messages = reported(partial);
    check('A damaged image is reported in the diagnostics instead of rejecting the document',
      messages.length === 2 && messages[0] !== beyondBudget && messages[1] === beyondBudget && placeholders(partial) === 2);
    check('The text that follows the images is still converted', partial.followingText === inventory.pdf.followingText && complete.followingText === partial.followingText);
    await screenshot('wasm-damaged-photograph');
    partial.passed = true;
  }
  async startupVocabularyChecks(page, assetBase, check, record) {
    const evidence = await page.evaluate(async moduleUrl => {
      const {StartupDiagnostic, BrowserConverter, BrowserEnvironment} = await import(moduleUrl);
      const hostile = 'private-runtime-detail.pdf <script>location="https://example.invalid/private"</script>';
      const raw = new StartupDiagnostic(hostile, hostile, hostile, {secureContext: true, worker: hostile,
        webAssembly: {message: hostile}, crypto: false, decompressionStream: null, filename: hostile});
      const safe = JSON.parse(JSON.stringify(raw));
      let terminated = 0;
      const worker = {postMessage() {}, terminate() { terminated++; }};
      const converter = new BrowserConverter(new URL('./', moduleUrl), () => {}, () => worker, () => 'private-report-job');
      const promise = converter.convert(hostile, new Uint8Array([1]));
      worker.onmessage({data: {type: 'progress', id: 'private-report-job', stage: 'loading-runtime', variant: 'asyncify'}});
      worker.onmessage({data: {type: 'progress', id: 'private-report-job', stage: hostile, variant: hostile}});
      worker.onmessage({data: {type: 'error', id: 'private-report-job', error: {
        code: 'runtime_initialization', stage: hostile, variant: hostile, message: hostile, stack: hostile,
      }}});
      const failure = await promise.catch(error => error);
      let workerCreated = false;
      const missing = new BrowserConverter(new URL('./', moduleUrl), () => {}, () => { workerCreated = true; return worker; },
        () => 'missing-capability', new BrowserEnvironment({}));
      const unavailable = await missing.convert(hostile, new Uint8Array([1])).catch(error => error);
      const available = {secureContext: true, worker: true, webAssembly: true, crypto: true, decompressionStream: true};
      const explain = capabilities => new StartupDiagnostic('runtime_capability', 'preparing-input', null, capabilities).missingCapability();
      const explanation = {each: Object.keys(available).map(name => explain({...available, [name]: false})),
        insecure: explain({...available, secureContext: false, crypto: false}), workerOnly: explain(available), hostile: raw.missingCapability()};
      return {safe, workerReport: failure.diagnostic, unavailableReport: unavailable.diagnostic, workerCreated, terminated, explanation,
        noPrivateValues: !JSON.stringify([safe, failure.diagnostic, unavailable.diagnostic]).includes('private-runtime-detail'),
        cleanup: converter.worker === null && converter.reject === null && converter.timer === null
          && missing.worker === null && missing.reject === null && missing.timer === null};
    }, new URL('app.js', assetBase).href);
    assert.deepEqual(evidence.safe, {schemaVersion: 1, applicationVersion: '0.4.5', code: 'engineError', stage: 'worker-loading', runtimeVariant: null,
      capabilities: {secureContext: true, worker: false, webAssembly: false, crypto: false, decompressionStream: false}});
    check('Diagnostic values are a closed vocabulary and cannot serialize private error text or additional fields', evidence.noPrivateValues);
    check('Unrecognized Worker progress and error details preserve the last known stage and runtime variant',
      evidence.workerReport.code === 'runtime_initialization' && evidence.workerReport.stage === 'loading-runtime' && evidence.workerReport.runtimeVariant === 'asyncify');
    check('Missing browser capabilities produce a bounded report before creating a Worker and release resources',
      evidence.unavailableReport.code === 'runtime_capability' && evidence.unavailableReport.stage === 'preparing-input'
      && !evidence.workerCreated && evidence.terminated === 1 && evidence.cleanup);
    assert.deepEqual(evidence.explanation.each, ['secureContext', 'worker', 'webAssembly', 'crypto', 'decompressionStream']);
    check('A report names its unavailable page capability from the closed list, an insecure context before the Web Crypto it disables, and none for a Worker-only restriction',
      evidence.explanation.insecure === 'secureContext' && evidence.explanation.workerOnly === null && evidence.explanation.hostile === 'worker');
    record.startupVocabulary = evidence;
  }
  async startupReport(page, expectedCode, expectedStage, pdf) {
    const details = page.locator('details.demo-startup-diagnostic');
    await details.waitFor();
    if (!await details.evaluate(element => element.open)) await details.locator('summary').click();
    const textarea = details.locator('textarea.demo-startup-report');
    await textarea.waitFor({state: 'visible'});
    assert.equal(await textarea.evaluate(element => element.readOnly), true);
    const serialized = await textarea.inputValue();
    const report = JSON.parse(serialized);
    assert.deepEqual(Object.keys(report).sort(), ['applicationVersion', 'capabilities', 'code', 'runtimeVariant', 'schemaVersion', 'stage']);
    assert.equal(report.schemaVersion, 1);
    assert.equal(report.applicationVersion, '0.4.5');
    assert.equal(report.code, expectedCode);
    assert.equal(report.stage, expectedStage);
    assert.ok([null, 'jspi', 'asyncify'].includes(report.runtimeVariant));
    assert.deepEqual(Object.keys(report.capabilities).sort(), ['crypto', 'decompressionStream', 'secureContext', 'webAssembly', 'worker']);
    assert.ok(Object.values(report.capabilities).every(value => typeof value === 'boolean'));
    assert.ok(!serialized.includes('private-startup-test') && !serialized.includes('private-runtime-detail')
      && !serialized.includes(pdf.toString()) && !serialized.includes(pdf.toString('base64')));
    return report;
  }
  async interceptWorker(page, prefix) {
    // Controlled local acceptance fixture: alter only the test worker response.
    await page.route('**/assets/conversion-worker.js', async route => {
      const response = await route.fetch();
      await route.fulfill({response, body: prefix + '\n' + await response.text()});
    });
  }
  async startupChecks(context, en, fr, pdf, check, record, browserName) {
    record.startupFailures = [];
    for (const [language, url, messages] of [
      ['en', en, ['The local conversion engine could not load or run.', 'A file needed by the local converter could not be downloaded.', 'A downloaded converter file did not match the expected version.']],
      ['fr', fr, ['Le moteur de conversion local n’a pas pu se charger ou s’exécuter.', 'Un fichier nécessaire au convertisseur local n’a pas pu être téléchargé.', 'Un fichier téléchargé du convertisseur ne correspond pas à la version attendue.']],
    ]) {
      for (const [index, scenario] of ['worker', 'download', 'integrity', 'wasm-missing', 'wasm-blocked'].entries()) {
        const page = await context.newPage();
        const requests = [];
        page.on('request', request => requests.push({url: request.url(), method: request.method(), body: request.postData()}));
        try {
          if (scenario === 'worker') await page.route('**/assets/conversion-worker.js', route => route.abort('blockedbyclient'));
          if (scenario === 'download') await page.route('**/assets/runtime-manifest.json', route => route.fulfill({status: 404, body: 'Missing runtime'}));
          if (scenario === 'integrity') await page.route('**/assets/runtime/*/php_8_3.js', route => route.fulfill({status: 200, contentType: 'text/javascript', body: 'fetch("/must-not-execute-corrupt-runtime")'}));
          if (scenario === 'wasm-missing') await this.interceptWorker(page,
            "Object.defineProperty(globalThis, 'WebAssembly', {value: undefined, configurable: true});");
          if (scenario === 'wasm-blocked') await this.interceptWorker(page,
            "WebAssembly.instantiate = async () => { throw new WebAssembly.CompileError('private-runtime-detail'); }; WebAssembly.compile = WebAssembly.instantiate;");
          await page.goto(url.href);
          await page.locator('.demo-sample').first().waitFor();
          await page.locator('input[type=file]').setInputFiles({name: 'private-startup-test.pdf', mimeType: 'application/pdf', buffer: pdf});
          await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true');
          const status = await page.locator('.demo-status').textContent();
          const code = ['engineError', 'runtime_download', 'runtime_integrity', 'wasm_unavailable', 'wasm_unavailable'][index];
          const stage = ['worker-loading', 'loading-runtime', 'loading-runtime', 'checking-runtime', 'checking-runtime'][index];
          const diagnostic = await this.startupReport(page, code, stage, pdf);
          check(language + ': ' + scenario + ' failure reports a private, bounded diagnostic and releases its busy state',
            (index >= messages.length || status.startsWith(messages[index])) && !status.includes('private-startup-test') && !status.includes('current version')
            && !status.includes('private-runtime-detail') && (index === 0 || index >= 3 ? diagnostic.runtimeVariant === null : ['jspi', 'asyncify'].includes(diagnostic.runtimeVariant))
            && await page.locator('[data-demo-root]').getAttribute('aria-busy') === 'false'
            && await page.locator('.demo-workspace iframe').count() === 0
            && requests.every(request => request.method === 'GET' && !request.body && !request.url.includes('must-not-execute') && !request.url.includes('private-startup-test')));
          if (scenario.startsWith('wasm-')) check(language + ': ' + scenario + ' is detected before fetching PHP or application bytes',
            !requests.some(request => /runtime-manifest\.json|\.wasm(?:\.gz)?$|application\.zip|php_8_3\.js/.test(request.url)));
          const filename = browserName + '-startup-' + language + '-' + scenario + '.png';
          await page.screenshot({path: path.join(this.output, filename), fullPage: true});
          record.screenshots.push(filename);
          record.startupFailures.push({language, scenario, status, diagnostic, controlledFailure: true, passed: true});
          await page.getByRole('button', {name: language === 'fr' ? 'Effacer mon fichier' : 'Clear my file', exact: true}).click();
          check(language + ': ' + scenario + ' diagnostic is removed when clearing the file', await page.locator('.demo-startup-diagnostic').count() === 0);
        } finally { await page.close(); }
      }
    }
  }
  async capabilityChecks(context, en, fr, pdf, check, record) {
    // Each capability disappears the way a browser setting or an extension removes
    // it: before application code runs and without throwing. Deleting WebAssembly
    // from the page and its Workers is what a per-site WebAssembly permission does.
    // The last scenario restricts the Worker only, which the page cannot observe.
    const remove = name => "Reflect.deleteProperty(globalThis, '" + name + "');";
    const scenarios = [
      {id: 'secureContext', page: "Object.defineProperty(globalThis, 'isSecureContext', {value: false, configurable: true});"},
      {id: 'worker', page: remove('Worker')},
      {id: 'webAssembly', page: remove('WebAssembly'), worker: remove('WebAssembly')},
      {id: 'crypto', page: "Object.defineProperty(Crypto.prototype, 'randomUUID', {value: undefined, configurable: true});"},
      {id: 'decompressionStream', page: remove('DecompressionStream')},
      {id: 'workerScope', worker: remove('DecompressionStream')},
    ];
    const copy = {
      en: {empty: 'Choose an example or a tagged PDF to begin.',
        secureContext: 'The local converter needs a secure context, which this page does not have. Open the demo over HTTPS or from localhost.',
        worker: 'Web Workers are turned off or blocked for this page, so the local converter cannot run.',
        webAssembly: 'WebAssembly is turned off or blocked for this page, so the local converter cannot run.',
        crypto: 'This browser does not provide the Web Crypto functions the local converter uses to verify its files.',
        decompressionStream: 'This browser does not provide DecompressionStream, which the local converter uses to unpack its engine.',
        workerScope: 'A browser capability needed by the local converter is unavailable in the conversion Worker.'},
      fr: {empty: 'Choisissez un exemple ou un PDF balisé pour commencer.',
        secureContext: 'Le convertisseur local exige un contexte sécurisé, que cette page n’a pas. Ouvrez la démo en HTTPS ou depuis localhost.',
        worker: 'Les Workers sont désactivés ou bloqués pour cette page : le convertisseur local ne peut pas s’exécuter.',
        webAssembly: 'WebAssembly est désactivé ou bloqué pour cette page : le convertisseur local ne peut pas s’exécuter.',
        crypto: 'Ce navigateur ne fournit pas les fonctions Web Crypto que le convertisseur local utilise pour vérifier ses fichiers.',
        decompressionStream: 'Ce navigateur ne fournit pas DecompressionStream, que le convertisseur local utilise pour décompresser son moteur.',
        workerScope: 'Une capacité du navigateur nécessaire au convertisseur local est indisponible dans le Worker de conversion.'},
    };
    record.capabilityFailures = [];
    for (const [language, url] of [['en', en], ['fr', fr]]) {
      for (const scenario of scenarios) {
        const pageLevel = scenario.id !== 'workerScope';
        const page = await context.newPage();
        const requests = [];
        page.on('request', request => requests.push({url: request.url(), method: request.method(), body: request.postData()}));
        try {
          if (scenario.page) await page.addInitScript(scenario.page);
          if (scenario.worker) await this.interceptWorker(page, scenario.worker);
          await page.goto(url.href);
          await page.locator('.demo-sample').first().waitFor();
          const requestStart = requests.length;
          await page.locator('input[type=file]').setInputFiles({name: 'private-startup-test.pdf', mimeType: 'application/pdf', buffer: pdf});
          await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true');
          const status = await page.locator('.demo-status').textContent();
          const diagnostic = await this.startupReport(page, 'runtime_capability', pageLevel ? 'preparing-input' : 'checking-runtime', pdf);
          check(language + ': ' + (pageLevel ? 'an unavailable ' + scenario.id + ' capability is explained by name' : 'a capability missing only in the Worker keeps the general explanation')
            + ', and only an insecure context is told to use HTTPS',
            status.startsWith(copy[language][scenario.id]) && /HTTPS/.test(status) === (scenario.id === 'secureContext')
            && Object.entries(diagnostic.capabilities).every(([name, available]) => available === (name !== scenario.id))
            && (pageLevel ? diagnostic.runtimeVariant === null : ['jspi', 'asyncify'].includes(diagnostic.runtimeVariant))
            && await page.locator('[data-demo-root]').getAttribute('aria-busy') === 'false'
            && await page.locator('.demo-workspace iframe').count() === 0
            && (!pageLevel || await page.locator('.demo-workspace').textContent() === copy[language].empty));
          check(language + ': ' + (pageLevel ? 'the missing ' + scenario.id + ' capability is detected before creating a Worker or' : 'the Worker-only restriction is detected before')
            + ' fetching PHP and application bytes',
            !requests.slice(requestStart).some(request => /runtime-manifest\.json|\.wasm(?:\.gz)?$|application\.zip|php_8_3\.js/.test(request.url)
              || (pageLevel && request.url.includes('conversion-worker.js')))
            && requests.every(request => request.method === 'GET' && !request.body && !request.url.includes('private-startup-test')));
          record.capabilityFailures.push({language, scenario: scenario.id, status, diagnostic, controlledFailure: true, passed: true});
        } finally { await page.close(); }
      }
    }
  }
  async disabledWebAssemblyCheck(type, en, fr, pdf, check, record, browserName) {
    // A second engine instance with WebAssembly really switched off, not an injected
    // script: the Firefox preference, or V8 without its JIT compilers in Chromium.
    const setting = browserName === 'firefox' ? 'javascript.options.wasm=false' : '--js-flags=--jitless';
    const browser = await type.launch({headless: true, ...(browserName === 'firefox'
      ? {firefoxUserPrefs: {'javascript.options.wasm': false}} : {args: ['--js-flags=--jitless']})});
    try {
      const context = await browser.newContext({viewport: {width: 1440, height: 1100}});
      record.disabledWebAssembly = {setting, version: browser.version(), cases: []};
      for (const [language, url, message] of [
        ['en', en, 'WebAssembly is turned off or blocked for this page, so the local converter cannot run.'],
        ['fr', fr, 'WebAssembly est désactivé ou bloqué pour cette page : le convertisseur local ne peut pas s’exécuter.'],
      ]) {
        const page = await context.newPage();
        const requests = [], errors = [];
        page.on('request', request => requests.push({url: request.url(), method: request.method(), body: request.postData()}));
        page.on('pageerror', error => errors.push(error.message));
        try {
          await page.goto(url.href);
          await page.locator('.demo-sample').first().waitFor();
          await page.waitForFunction(() => document.querySelector('[data-demo-root]')?.getAttribute('aria-busy') === 'false' && document.querySelector('.demo-result-frame'));
          check(language + ': the gallery opens its first example in a real engine without WebAssembly (' + setting + ')',
            await page.evaluate(() => typeof WebAssembly === 'undefined') && await page.locator('.demo-sample[aria-pressed=true]').count() === 1);
          const requestStart = requests.length;
          await page.locator('input[type=file]').setInputFiles({name: 'private-startup-test.pdf', mimeType: 'application/pdf', buffer: pdf});
          await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true');
          const status = await page.locator('.demo-status').textContent();
          const diagnostic = await this.startupReport(page, 'runtime_capability', 'preparing-input', pdf);
          assert.deepEqual(diagnostic.capabilities, {secureContext: true, worker: true, webAssembly: false, crypto: true, decompressionStream: true});
          check(language + ': that engine reproduces the reported diagnostic and is told about WebAssembly, not HTTPS',
            status.startsWith(message) && !/HTTPS|localhost/.test(status) && diagnostic.runtimeVariant === null
            && await page.locator('[data-demo-root]').getAttribute('aria-busy') === 'false'
            && !requests.slice(requestStart).some(request => /conversion-worker\.js|runtime-manifest\.json|\.wasm(?:\.gz)?$|application\.zip|php_8_3\.js/.test(request.url))
            && requests.every(request => request.method === 'GET' && !request.body && !request.url.includes('private-startup-test'))
            && errors.length === 0);
          const filename = browserName + '-startup-' + language + '-webassembly-disabled.png';
          await page.screenshot({path: path.join(this.output, filename), fullPage: true});
          record.screenshots.push(filename);
          record.disabledWebAssembly.cases.push({language, status, diagnostic, realEngineSetting: true, passed: true});
        } finally { await page.close(); }
      }
    } finally { await browser.close(); }
  }
  async runtimeFallbackChecks(context, url, pdf, nativeHtml, check, record) {
    const page = await context.newPage();
    const requests = [];
    page.on('request', request => requests.push({url: request.url(), method: request.method(), body: request.postData()}));
    try {
      await this.interceptWorker(page,
        "Object.defineProperty(WebAssembly, 'Suspending', {value: function Suspending() {}, configurable: true}); Object.defineProperty(WebAssembly, 'promising', {value: undefined, configurable: true});");
      await page.goto(url.href);
      await page.locator('.demo-sample').first().waitFor();
      const requestStart = requests.length;
      await page.locator('input[type=file]').setInputFiles({name: 'mathml.pdf', mimeType: 'application/pdf', buffer: pdf});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.textContent.includes('Conversion complete'), null, {timeout: 45000});
      await page.getByRole('tab', {name: 'HTML code', exact: true}).click();
      assert.equal(await page.locator('.demo-code').textContent(), nativeHtml);
      check('Partial JSPI APIs select Asyncify and still produce byte-exact native HTML in a real Worker',
        requests.some(request => /runtime\/asyncify\/.*\.wasm\.gz$/.test(request.url))
        && !requests.some(request => /runtime\/jspi\//.test(request.url))
        && await page.locator('.demo-startup-diagnostic').count() === 0);
      check('The Asyncify fallback sends no PDF bytes or filename after file selection',
        requests.slice(requestStart).every(request => request.method === 'GET' && !request.body && new URL(request.url).origin === this.base.origin
          && !request.url.includes('mathml.pdf')));
      record.runtimeFallback = {scenario: 'Suspending-without-promising', selectedVariant: 'asyncify', realConversion: true,
        nativeHtmlSha256: crypto.createHash('sha256').update(nativeHtml).digest('hex'), passed: true};
    } finally { await page.close(); }
  }
  async startupTimeoutChecks(context, url, pdf, check, record) {
    record.timeoutClassification = [];
    for (const stage of ['worker-loading', 'checking-runtime', 'loading-runtime', 'initializing-runtime', 'loading-library', 'initializing-library', 'inspecting', 'converting']) {
      const page = await context.newPage();
      const processing = ['inspecting', 'converting'].includes(stage);
      try {
        await page.addInitScript(stage => {
          window.timeoutWorkers = [];
          window.Worker = class {
            constructor() { this.terminated = 0; window.timeoutWorkers.push(this); }
            terminate() { this.terminated++; }
            postMessage(message) {
              this.message = message;
              if (stage !== 'worker-loading') queueMicrotask(() => this.onmessage({data: {
                type: 'progress', id: message.id, stage, variant: stage === 'checking-runtime' ? null : 'asyncify',
              }}));
            }
          };
        }, stage);
        await page.clock.install();
        await page.goto(url.href);
        await page.locator('.demo-sample').first().waitFor();
        await page.locator('input[type=file]').setInputFiles({name: 'private-startup-test.pdf', mimeType: 'application/pdf', buffer: pdf});
        await page.waitForFunction(() => window.timeoutWorkers[0]?.message);
        await page.clock.fastForward(30001);
        await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true');
        const status = await page.locator('.demo-status').textContent();
        const diagnostic = processing ? null : await this.startupReport(page, 'startup_timeout', stage, pdf);
        check(stage + ': the deadline distinguishes engine startup from PDF processing', processing
          ? status.startsWith('This document exceeded the 30-second limit.') && await page.locator('.demo-startup-diagnostic').count() === 0
          : !status.includes('smaller or simpler') && diagnostic.stage === stage
            && diagnostic.runtimeVariant === (['worker-loading', 'checking-runtime'].includes(stage) ? null : 'asyncify'));
        check(stage + ': a timed-out Worker is terminated exactly once and clears busy state',
          await page.evaluate(() => window.timeoutWorkers[0].terminated === 1)
          && await page.locator('[data-demo-root]').getAttribute('aria-busy') === 'false');
        record.timeoutClassification.push({stage, code: processing ? 'timeout' : 'startup_timeout', diagnostic, controlledClock: true, passed: true});
      } finally { await page.close(); }
    }
  }
  async welshBrowserCheck(browser, url, pdf, check, record, browserName) {
    const context = await browser.newContext({locale: 'cy'});
    const page = await context.newPage();
    try {
      await page.route('**/assets/conversion-worker.js', route => route.abort('blockedbyclient'));
      await page.goto(url.href);
      await page.locator('.demo-sample').first().waitFor();
      await page.locator('input[type=file]').setInputFiles({name: 'private-startup-test.pdf', mimeType: 'application/pdf', buffer: pdf});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.dataset.error === 'true');
      const diagnostic = await this.startupReport(page, 'engineError', 'worker-loading', pdf);
      check('A Welsh browser locale retains the English page and its readable startup diagnostic',
        await page.evaluate(() => navigator.language === 'cy')
        && (await page.locator('.demo-status').textContent()).startsWith('The local conversion engine could not load or run.'));
      await page.setViewportSize({width: 390, height: 844});
      const details = page.locator('.demo-startup-diagnostic'), summary = details.locator('summary');
      await summary.click(); await summary.focus(); await page.keyboard.press('Enter');
      check('The startup diagnostic disclosure opens by keyboard on a mobile viewport', await details.evaluate(element => element.open));
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable: true,
        value: {writeText: async () => { throw new Error('Controlled clipboard denial'); }}}));
      await page.getByRole('button', {name: 'Copy diagnostic', exact: true}).click();
      check('Clipboard refusal selects the full readonly report for manual copying without horizontal overflow',
        await page.locator('.demo-startup-report').evaluate(element => document.activeElement === element
          && element.selectionStart === 0 && element.selectionEnd === element.value.length && element.readOnly)
        && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      const filename = browserName + '-startup-cy-mobile.png';
      await page.screenshot({path: path.join(this.output, filename), fullPage: true}); record.screenshots.push(filename);
      record.welshBrowser = {locale: 'cy', pageLanguage: 'en', diagnostic, keyboardDisclosure: true,
        mobileNoOverflow: true, manualCopyFallback: true, passed: true};
    } finally { await context.close(); }
  }
  async raceChecks(context, url, assetBase, pdf, check) {
    const page = await context.newPage();
    let releaseManifest, manifestRequested, releaseZip, zipRequested;
    const manifestGate = new Promise(resolve => { releaseManifest = resolve; });
    const manifestStarted = new Promise(resolve => { manifestRequested = resolve; });
    const zipGate = new Promise(resolve => { releaseZip = resolve; });
    const zipStarted = new Promise(resolve => { zipRequested = resolve; });
    try {
      await page.route('**/gallery/gallery-manifest.json', async route => {
        manifestRequested(); await manifestGate; await route.continue().catch(() => {});
      });
      await page.goto(url.href);
      await manifestStarted;
      await page.locator('input[type=file]').setInputFiles({name: 'startup-race.pdf', mimeType: 'application/pdf', buffer: pdf});
      await page.waitForFunction(() => document.querySelector('.demo-status')?.textContent.includes('Conversion complete'), null, {timeout: 45000});
      releaseManifest();
      await page.waitForFunction(() => document.querySelector('.demo-sample') && document.querySelector('[data-demo-root]')?.getAttribute('aria-busy') === 'false');
      check('A late initial gallery manifest cannot replace an imported result',
        await page.locator('.demo-workspace h3').textContent() === 'startup-race.pdf'
        && (await page.locator('.demo-status').textContent()).includes('Conversion complete'));
      await page.route('**/assets/fflate.js', async route => {
        zipRequested(); await zipGate; await route.continue().catch(() => {});
      });
      const downloads = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      await page.getByRole('button', {name: 'Download HTML + assets', exact: true}).click();
      await zipStarted;
      await page.getByRole('button', {name: 'Clear my file', exact: true}).click();
      releaseZip();
      await page.evaluate(moduleUrl => import(moduleUrl).then(() => true), new URL('assets/fflate.js', assetBase).href);
      check('Clearing a file cancels a pending ZIP export without restoring errors or results', downloads.length === 0
        && await page.locator('.demo-workspace h3').count() === 0
        && await page.locator('.demo-status').getAttribute('data-error') === 'false'
        && await page.locator('input[type=file]').evaluate(element => element.files.length === 0));
    } finally {
      releaseManifest(); releaseZip(); await page.close();
    }
  }
}

new BrowserChecks().run().catch(error => { process.stderr.write(error.stack + '\n'); process.exitCode = 1; });
