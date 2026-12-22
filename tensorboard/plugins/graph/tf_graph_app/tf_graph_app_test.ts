/* Copyright 2026 The TensorFlow Authors. All Rights Reserved.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
==============================================================================*/

import './tf-graph-app';

// Note: these tests avoid parsing a real graph. Under karma's spec_bundle,
// lodash is not bundled correctly for tf_graph_common (see the disabled
// karma_test in //tensorboard/plugins/graph/BUILD), so graph construction
// throws `_.each is not a function`.

describe('tf-graph-app', () => {
  let app: any;

  beforeEach(() => {
    app = document.createElement('tf-graph-app');
    document.body.appendChild(app);
  });

  afterEach(() => {
    app.remove();
  });

  it('binds autoExtractNodes from the controls to tf-graph-board', () => {
    const controls = app.$$('tf-graph-controls');
    const board = app.$$('#graphboard');

    // tf-graph-controls defaults autoExtractNodes to true.
    expect(board.autoExtractNodes).toBeTrue();

    controls.autoExtractNodes = false;
    expect(board.autoExtractNodes).toBeFalse();

    controls.autoExtractNodes = true;
    expect(board.autoExtractNodes).toBeTrue();
  });

  it('passes the requested filename to downloadAsImage', () => {
    const board = app.$$('#graphboard');
    const downloadSpy = spyOn(board, 'downloadAsImage');

    app.$$('tf-graph-controls').dispatchEvent(
      new CustomEvent('download-image-requested', {detail: 'graph.png'})
    );

    expect(downloadSpy).toHaveBeenCalledOnceWith('graph.png');
  });

  it('does not throw when pbtxt is set without datasets', () => {
    const loader = app.$$('#loader');
    const parseSpy = spyOn(loader, '_parseAndConstructHierarchicalGraph');
    expect(loader.datasets).toBeUndefined();
    // Mounting schedules a debounced load; flushing runs it synchronously.
    expect(loader.isDebouncerActive('load')).toBeTrue();

    app.pbtxt = 'node { name: "a" op: "Const" }';

    expect(parseSpy).toHaveBeenCalledOnceWith(null, jasmine.any(Blob));
    expect(() => loader.flushDebouncer('load')).not.toThrow();
  });
});
