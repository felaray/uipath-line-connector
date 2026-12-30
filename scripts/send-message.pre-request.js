// UiPath Connector Builder pre-request script.
// Attach to the Scripts tab of the three POST resources only (push, broadcast, multicast).
// Turns the flat activity fields into the body LINE expects:
//   { to, messages: [ { type, ... } ], notificationDisabled }

// Set to true on the multicast resource: LINE requires `to` to be an array there.
var MULTICAST = false;

var input = typeof request_body_map === 'string'
  ? JSON.parse(request_body_map)
  : (request_body_map || {});

var fieldsByType = {
  text: ['text'],
  sticker: ['packageId', 'stickerId'],
  image: ['originalContentUrl', 'previewImageUrl'],
  location: ['title', 'address', 'latitude', 'longitude']
};

var type = String(input.messageType || 'text').toLowerCase();
var fields = fieldsByType[type];

if (!fields) {
  done({ continue: false, response_error_message: 'messageType must be text, sticker, image or location.' });
} else {
  var message = { type: type };
  fields.forEach(function (name) {
    var value = input[name];
    if (value === undefined || value === null || value === '') { return; }
    message[name] = (name === 'latitude' || name === 'longitude') ? Number(value) : value;
  });

  var body = { messages: [message] };

  if (input.to) {
    var split = typeof input.to === 'string' && (MULTICAST || input.to.indexOf(',') !== -1);
    body.to = split
      ? input.to.split(',').map(function (id) { return id.trim(); }).filter(Boolean)
      : input.to;
  }
  if (input.notificationDisabled !== undefined && input.notificationDisabled !== null) {
    body.notificationDisabled = input.notificationDisabled === true || input.notificationDisabled === 'true';
  }

  done({ request_vendor_body: JSON.stringify(body) });
}
