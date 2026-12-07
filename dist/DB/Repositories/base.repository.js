export default class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
        this.model = model;
    }
    // Functions
    createDocument(data) {
        return this.model.create(data);
    }
    findAllDocuments(filters) {
        return this.model.find(filters);
    }
    findDocumentById({ _id, projection = null, }) {
        return this.model.findById(_id, projection);
    }
    findOneDocument(filters) {
        return this.model.findOne(filters);
    }
    findAndUpdateDocument(filters, updates) {
        return this.model.findOneAndUpdate(filters, updates, {
            returnDocument: "after",
            runValidators: true,
        });
    }
    findByIdAndUpdateDocument(_id, updates, options) {
        return this.model.findByIdAndUpdate(_id, updates, options);
    }
}
