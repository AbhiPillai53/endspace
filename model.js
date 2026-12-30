(function(root) {
  function tokens(text) {
    return String(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  }
  function train(rows) {
    const groups = new Map();
    const vocabulary = new Set();
    for (const row of rows) {
      const label = row.label.trim();
      const words = tokens(row.text);
      if (!label || !words.length) throw new Error('Every example needs a label and text.');
      if (!groups.has(label)) groups.set(label, {label, documents:0, total:0, counts:Object.create(null)});
      const group = groups.get(label);
      group.documents++;
      for (const word of words) {
        vocabulary.add(word);
        group.counts[word] = (group.counts[word] || 0) + 1;
        group.total++;
      }
    }
    if (groups.size < 2 || [...groups.values()].some(g => g.documents < 2)) {
      throw new Error('Use at least two labels with two examples each.');
    }
    return {groups:[...groups.values()], vocabulary:[...vocabulary], documents:rows.length};
  }
  function predict(model, text) {
    const vocabulary = new Set(model.vocabulary);
    const words = tokens(text).filter(w => vocabulary.has(w));
    if (!words.length) throw new Error('No words in this text appear in the training examples.');
    const scores = model.groups.map(g => {
      let score = Math.log(g.documents / model.documents);
      for (const word of words) {
        const count = Object.prototype.hasOwnProperty.call(g.counts, word) ? g.counts[word] : 0;
        score += Math.log((count + 1) / (g.total + vocabulary.size));
      }
      return {label:g.label, score};
    });
    const max = Math.max(...scores.map(s => s.score));
    const weights = scores.map(s => Math.exp(s.score - max));
    const sum = weights.reduce((a,b) => a+b, 0);
    return scores.map((s,i) => ({label:s.label, probability:weights[i]/sum}))
      .sort((a,b) => b.probability-a.probability);
  }
  const api = {train, predict};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EndspaceModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
