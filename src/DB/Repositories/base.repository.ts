import type {
  Types,
  ProjectionType,
  QueryFilter,
  Model,
  UpdateQuery,
  QueryOptions,
} from "mongoose";
import type { DeleteOptions } from "mongodb";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.ts";
export default abstract class BaseRepository<T> {
  constructor(protected model: Model<T>) {}

  // Functions
  createDocument(data: Partial<T>): Promise<T> {
    return this.model.create(data);
  }

  findAllDocuments(
    filters: QueryFilter<T> = {},
    projection: ProjectionType<T> | null = null,
    options: QueryOptions<T> = {},
  ) {
    return this.model.find(filters, projection, options);
  }

  findDocumentById({
    _id,
    projection = null,
    options = {},
  }: {
    _id: Types.ObjectId;
    projection?: ProjectionType<T> | null;
    options?: QueryOptions<T>;
  }) {
    return this.model.findById(_id, projection, options);
  }

  findOneDocument(
    filters: QueryFilter<T>,
    projection: ProjectionType<T> | null = null,
    options: QueryOptions<T> = {},
  ) {
    return this.model.findOne(filters, projection, options);
  }

  findAndUpdateDocument(
    filters: QueryFilter<T>,
    updates: UpdateQuery<T>,
    options: QueryOptions<T> = {},
  ) {
    return this.model.findOneAndUpdate(filters, updates, {
      returnDocument: "after",
      runValidators: true,
      ...options,
    });
  }

  findByIdAndUpdateDocument(
    _id: Types.ObjectId,
    updates: UpdateQuery<T>,
    options: QueryOptions<T> = {},
  ) {
    return this.model.findByIdAndUpdate(_id, updates, options);
  }

  findAndDeleteDocument(
    filters: QueryFilter<T>,
    options: QueryOptions<T> = {},
  ) {
    return this.model.findOneAndDelete(filters, options);
  }

  deleteManyDocuments(filters: QueryFilter<T>, options: DeleteOptions = {}) {
    if (Object.keys(filters).length === 0) {
      throw new Error("Delete filters cannot be empty");
    }

    return this.model.deleteMany(filters, options);
  }

  findByIdAndDeleteDocument(
    _id: Types.ObjectId,
    options: QueryOptions<T> = {},
  ) {
    return this.model.findByIdAndDelete(_id, options);
  }

  countDocuments(filters: QueryFilter<T>) {
    return this.model.countDocuments(filters);
  }

  updateManyDocuments(filters: QueryFilter<T>, updates: UpdateQuery<T>) {
    if (Object.keys(filters).length === 0)
      throw new BadRequestException("Update filters cannot be empty");
    return this.model.updateMany(filters, updates);
  }
}
