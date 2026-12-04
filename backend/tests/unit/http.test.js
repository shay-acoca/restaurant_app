const { pick, parsePagination, parseSort, queryString } = require('../../utils/http');

describe('utils/http', () => {
  test('pick keeps only whitelisted keys (mass-assignment guard)', () => {
    const body = { name: 'Dana', isAdmin: true, password: 'x', email: 'd@x.io' };
    expect(pick(body, ['name', 'email'])).toEqual({ name: 'Dana', email: 'd@x.io' });
  });

  test('parsePagination clamps page and limit', () => {
    expect(parsePagination({ page: '-3', limit: '100000' }, { maxLimit: 50 })).toEqual({ page: 1, limit: 50, skip: 0 });
    expect(parsePagination({ page: '3', limit: '10' })).toEqual({ page: 3, limit: 10, skip: 20 });
    expect(parsePagination({ page: 'abc' })).toEqual({ page: 1, limit: 12, skip: 0 });
  });

  test('parseSort only accepts whitelisted fields', () => {
    expect(parseSort('-price', ['price'])).toBe('-price');
    expect(parseSort('password', ['price'])).toBe('-createdAt');
    expect(parseSort({ $gt: '' }, ['price'])).toBe('-createdAt');
  });

  test('queryString rejects arrays and operator objects', () => {
    expect(queryString('Tel Aviv')).toBe('Tel Aviv');
    expect(queryString(['a', 'b'])).toBeUndefined();
    expect(queryString({ $ne: null })).toBeUndefined();
  });
});
