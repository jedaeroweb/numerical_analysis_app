/* eslint-env jest */
export default {
  hide: jest.fn(() => Promise.resolve()),
  isVisible: jest.fn(() => false),
};
