module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // No extra plugins needed; we removed reanimated
  };
};
