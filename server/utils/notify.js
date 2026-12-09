const Notification = require('../models/Notification');

// Create one notification for each user in the list
exports.notify = async (userIds, message, type, link) => {
  const docs = userIds.map((id) => ({ user: id, message, type, link }));
  if (docs.length > 0) await Notification.insertMany(docs);
};
