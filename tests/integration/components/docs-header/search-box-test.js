import { module, test } from 'qunit';
import { setupRenderingTest } from 'ember-qunit';
import { render } from '@ember/test-helpers';
import { hbs } from 'ember-cli-htmlbars';
import Service from '@ember/service';
import { getAddonDocsConfig } from 'ember-cli-addon-docs/-private/config';

module('Integration | Component | docs-header/search-box', function (hooks) {
  setupRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.originalFastBoot = window.FastBoot;
  });

  hooks.afterEach(function () {
    window.FastBoot = this.originalFastBoot;
  });

  test('it renders in FastBoot when the project is not loaded yet', async function (assert) {
    let { projectName } = getAddonDocsConfig(this);
    let payload = JSON.stringify({
      data: { id: projectName, type: 'project', attributes: {} },
    });

    // Set up ember-keyboard as in a browser, it cannot be torn down otherwise
    this.owner.lookup('service:keyboard');
    this.owner.unregister('service:fastboot');
    this.owner.register(
      'service:fastboot',
      class extends Service {
        isFastBoot = true;
      },
    );
    window.FastBoot = {
      distPath: 'dist',
      require: (name) =>
        ({
          fs: { readFileSync: () => payload },
          path: { join: (...parts) => parts.join('/') },
        })[name],
    };

    await render(hbs`<DocsHeader::SearchBox />`);

    assert.dom('[data-test-search-box-input]').isNotDisabled();
    assert.ok(
      this.owner
        .lookup('service:docs-store')
        .peekRecord('project', projectName),
      'the project is loaded',
    );
  });
});
