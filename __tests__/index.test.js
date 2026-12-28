// workaround for "Encoding not recognized: 'UTF-8' (searched as: 'utf8')"
require('../node_modules/iconv-lite').encodingExists('foo');

jest.mock('../src/get_og_data', () => jest.fn());
const ogData = {};
const getOgData = require('../src/get_og_data');
getOgData.mockImplementation((url) => {
  return ogData;
});

const linkPreviewPlugin = require('../src/index');
const md = require('markdown-it')().use(linkPreviewPlugin);

beforeEach(() => {});
afterEach(() => {});

it('get link preview html', () => {
  /* eslint-disable max-len */
  ogData.title = 'junkawa/figma_jp<>"&&lt;&gt;&quot;&amp;';
  ogData.description =
    'Japanese Chrome Extension for figma. Contribute to junkawa/figma_jp development by creating an account on GitHub.';
  ogData.site_name = 'GitHub'; // TODO null test
  ogData.image =
    'https://repository-images.githubusercontent.com/292775522/57a0a600-f246-11ea-9b1a-078a5abb05e8';
  ogData.url = 'https://github.com/junkawa/figma_jp';
  const result = md.render('[@preview](https://github.com/junkawa/figma_jp)');
  expect(result).toMatch(
      '<p><div class="link-preview-widget"><a href="https://github.com/junkawa/figma_jp" rel="noopener" target="_blank"><div class="link-preview-widget-title">junkawa/figma_jp&lt;&gt;&quot;&amp;&lt;&gt;&quot;&amp;</div><div class="link-preview-widget-description">Japanese Chrome Extension for figma. Contribute to junkawa/figma_jp development by creating an account on GitHub.</div><div class="link-preview-widget-url">GitHub</div></a><a class="link-preview-widget-image" href="https://github.com/junkawa/figma_jp" rel="noopener" style="background-image: url(\'https://repository-images.githubusercontent.com/292775522/57a0a600-f246-11ea-9b1a-078a5abb05e8\');" target="_blank"></a></div></p>',
  );
  /* eslint-enable max-len */
});

it('uses a custom renderer only for preview links', () => {
  const renderPreview = jest.fn(() => '<span>preview</span>');
  const custom = require('markdown-it')().use(linkPreviewPlugin, {renderPreview});
  const result = custom.renderInline('[@preview](/post) [regular](/other)');

  expect(result).toBe('<span>preview</span> <a href="/other">regular</a>');
  expect(renderPreview).toHaveBeenCalledTimes(1);
  expect(renderPreview).toHaveBeenCalledWith(ogData);
});
