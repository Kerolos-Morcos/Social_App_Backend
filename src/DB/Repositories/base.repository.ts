import type { Types } from "mongoose";
import type { ProjectionType, QueryFilter } from "mongoose";
import type { Model } from "mongoose";
import type { UpdateQuery } from "mongoose";

export default abstract class BaseRepository<T> {
  constructor(protected model: Model<T>) {
    this.model = model;
  }

  // Functions
  createDocument(data: Partial<T>): Promise<T> {
    return this.model.create(data);
  }

  findAllDocuments(filters: QueryFilter<T>) {
    return this.model.find(filters);
  }

  findDocumentById({
    _id,
    projection = null,
  }: {
    _id: Types.ObjectId;
    projection?: ProjectionType<T> | null;
  }) {
    return this.model.findById(_id, projection);
  }

  findOneDocument(filters: QueryFilter<T>) {
    return this.model.findOne(filters);
  }

  findAndUpdateDocument(filters: QueryFilter<T>, updates: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(filters, updates, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  findByIdAndUpdateDocument(
    _id: Types.ObjectId,
    updates: UpdateQuery<T>,
    options: any,
  ) {
    return this.model.findByIdAndUpdate(_id, updates, options);
  }

  //   findAndDeleteDocument(filters) {
  //     return this.model.findOneAndDelete(filters);
  //   }

  //   findByIdAndDeleteDocument(_id) {
  //     return this.model.findByIdAndDelete(_id);
  //   }
}
