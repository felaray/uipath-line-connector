"""Build line-messaging.swagger.json from the Power Platform definition.

Usage: python tools/build_openapi.py <apiDefinition.swagger.json>
Send operations get flat fields, because UiPath Connector Builder does not
support nested array objects. scripts/send-message.pre-request.js rebuilds them.
"""
import copy
import json
import sys
from pathlib import Path

src = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8-sig"))


def strip(node):
    """Drop Power Platform x-ms-* extensions, keeping x-ms-summary as title."""
    if isinstance(node, dict):
        out = {k: strip(v) for k, v in node.items() if not k.startswith("x-ms-")}
        if "x-ms-summary" in node and node.get("in", "body") == "body":
            out["title"] = node["x-ms-summary"]
        return out
    if isinstance(node, list):
        return [strip(v) for v in node]
    return node


message = copy.deepcopy(src["definitions"]["Message"]["properties"])
message["messageType"] = message.pop("type")
order = ["messageType"] + [k for k in message if k != "messageType"]

paths = copy.deepcopy(src["paths"])
for path in ("/v2/bot/message/push", "/v2/bot/message/broadcast", "/v2/bot/message/multicast"):
    op = paths[path]["post"]
    op["parameters"] = [p for p in op["parameters"] if p["in"] == "body"]
    schema = op["parameters"][0]["schema"]
    old = schema["properties"]
    props = {}
    if "to" in old:
        props["to"] = old["to"]
    for key in order:
        props[key] = message[key]
    props["notificationDisabled"] = old["notificationDisabled"]
    schema["properties"] = props
    schema["required"] = (["to"] if "to" in old else []) + ["messageType"]
    op["description"] = op["description"].replace("Send messages", "Send a message").replace(
        "Send the same messages", "Send the same message")

doc = {
    "swagger": "2.0",
    "info": {
        "title": "Line Message",
        "version": "1.0.0",
        "description": src["info"]["description"],
        "contact": src["info"]["contact"],
    },
    "host": src["host"],
    "basePath": "/",
    "schemes": ["https"],
    "consumes": ["application/json"],
    "produces": ["application/json"],
    "securityDefinitions": {"ChannelAccessToken": {"type": "apiKey", "in": "header", "name": "Authorization"}},
    "security": [{"ChannelAccessToken": []}],
    "paths": paths,
}
out = Path(__file__).resolve().parent.parent / "line-messaging.swagger.json"
out.write_text(json.dumps(strip(doc), indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
print(out.name)
