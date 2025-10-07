const isValidDate = (dateStr) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr);

module.exports = {
  isValidDate
};
