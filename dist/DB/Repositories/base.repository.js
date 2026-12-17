import { BadRequestException } from "../../Common/Utils/Errors/exception.error.js";
export default class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    // Functions
    createDocument(data) {
        return this.model.create(data);
    }
    findAllDocuments(filters = {}, projection = null, options = {}) {
        return this.model.find(filters, projection, options);
    }
    findDocumentById({ _id, projection = null, options = {}, }) {
        return this.model.findById(_id, projection, options);
    }
    findOneDocument(filters, projection = null, options = {}) {
        return this.model.findOne(filters, projection, options);
    }
    findAndUpdateDocument(filters, updates, options = {}) {
        return this.model.findOneAndUpdate(filters, updates, {
            returnDocument: "after",
            runValidators: true,
            ...options,
        });
    }
    findByIdAndUpdateDocument(_id, updates, options = {}) {
        return this.model.findByIdAndUpdate(_id, updates, options);
    }
    findAndDeleteDocument(filters, options = {}) {
        return this.model.findOneAndDelete(filters, options);
    }
    deleteManyDocuments(filters, options = {}) {
        if (Object.keys(filters).length === 0) {
            throw new Error("Delete filters cannot be empty");
        }
        return this.model.deleteMany(filters, options);
    }
    findByIdAndDeleteDocument(_id, options = {}) {
        return this.model.findByIdAndDelete(_id, options);
    }
    countDocuments(filters) {
        return this.model.countDocuments(filters);
    }
    updateManyDocuments(filters, updates) {
        if (Object.keys(filters).length === 0)
            throw new BadRequestException("Update filters cannot be empty");
        return this.model.updateMany(filters, updates);
    }
}
