if (process.env.NODE_ENV === 'development') {
  void Promise.all([
    import('@animatorkit/editor'),
    import('@animatorkit/editor/tweaks/gui/index.js'),
  ]).then(([, { GUI }]) => {
    // Editor 1.1 exposes Show stats through its GUI refs, outside defaultLayout.
    GUI.Ref('@@isEditorVisible')(true);
    GUI.Ref('@@editorStatsVisible')(true);
    GUI.Ref('@@timelineVisible')(false);
  });
}
