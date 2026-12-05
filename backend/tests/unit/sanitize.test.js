const { strip } = require('../../middleware/sanitize');

describe('middleware/sanitize', () => {
  test('removes operator and dotted keys at any depth', () => {
    const body = {
      email: { $ne: null },
      profile: { name: 'Dana', 'a.b': 1, nested: [{ $where: 'sleep(1000)', ok: true }] },
    };
    expect(strip(body)).toEqual({ email: {}, profile: { name: 'Dana', nested: [{ ok: true }] } });
  });

  test('leaves plain values untouched', () => {
    expect(strip({ title: '$5 hummus', price: 5, tags: ['a', 'b'] })).toEqual({
      title: '$5 hummus',
      price: 5,
      tags: ['a', 'b'],
    });
  });
});
