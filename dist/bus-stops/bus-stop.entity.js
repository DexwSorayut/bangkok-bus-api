"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusStop = void 0;
const typeorm_1 = require("typeorm");
let BusStop = class BusStop {
    id;
    objectId;
    gmlId;
    specificCode;
    location;
    savedDate;
    name;
    latitude;
    longitude;
};
exports.BusStop = BusStop;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], BusStop.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], BusStop.prototype, "objectId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], BusStop.prototype, "gmlId", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 254 }),
    __metadata("design:type", String)
], BusStop.prototype, "specificCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 254 }),
    __metadata("design:type", String)
], BusStop.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50 }),
    __metadata("design:type", String)
], BusStop.prototype, "savedDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 254 }),
    __metadata("design:type", String)
], BusStop.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)('double'),
    __metadata("design:type", Number)
], BusStop.prototype, "latitude", void 0);
__decorate([
    (0, typeorm_1.Column)('double'),
    __metadata("design:type", Number)
], BusStop.prototype, "longitude", void 0);
exports.BusStop = BusStop = __decorate([
    (0, typeorm_1.Entity)('bus_stops')
], BusStop);
//# sourceMappingURL=bus-stop.entity.js.map