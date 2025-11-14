"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceType = exports.PostStatus = void 0;
var PostStatus;
(function (PostStatus) {
    PostStatus["DRAFT"] = "DRAFT";
    PostStatus["PUBLISHED"] = "PUBLISHED";
    PostStatus["ARCHIVED"] = "ARCHIVED";
})(PostStatus || (exports.PostStatus = PostStatus = {}));
var ResourceType;
(function (ResourceType) {
    ResourceType["LINK"] = "LINK";
    ResourceType["DOWNLOAD"] = "DOWNLOAD";
    ResourceType["VIDEO"] = "VIDEO";
    ResourceType["AUDIO"] = "AUDIO";
    ResourceType["DOCUMENT"] = "DOCUMENT";
})(ResourceType || (exports.ResourceType = ResourceType = {}));
//# sourceMappingURL=content.js.map