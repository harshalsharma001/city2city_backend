import BaseModel from '~/models/BaseModel';

class driverModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    async fetchDriverList(query = {}, filter_by_doc, rating_from, rating_to, search, limit, offset, tableName = this.table, count) {
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        let result = this.db(tableName);
        const self = this;

        if (count === 1) {
            result
                .select(self.db.raw('COUNT(*) AS driver_count'))
                .from(function (sel) {
                    sel.select(`${tableName}.id`)
                        .select(self.db.raw(`CASE WHEN COUNT(DISTINCT user_doc.status) = 1 AND MAX(user_doc.status) = 'approved' THEN 'approved' WHEN 'rejected' IN (SELECT DISTINCT status FROM c2c_user_documents WHERE user_id = '${tableName}.id') THEN 'rejected' ELSE 'pending' END AS user_doc_status`))
                        .select(`${tableName}.first_name`,
                            `${tableName}.last_name`,
                            `${tableName}.email`,
                            `${tableName}.phone_number`,
                            `${tableName}.commission`,
                            self.db.raw(`CalculateUserRating(${tableName}.id) as rating`))
                        .from(`${tableName}`)
                        .leftJoin('c2c_user_documents AS user_doc', 'user_doc.user_id', `${tableName}.id`)
                        .where(query)

                    if (search) {
                        sel.where(builder => {
                            builder.where(`${tableName}.first_name`, 'like', `%${search}%`)
                                .orWhere(`${tableName}.last_name`, 'like', `%${search}%`)
                                .orWhere(`${tableName}.email`, 'like', `%${search}%`)
                                .orWhere(`${tableName}.phone_number`, 'like', `%${search}%`);
                        });
                    }

                    if (rating_from !== undefined && rating_to !== undefined && rating_from !== '' && rating_to !== '') {
                        sel.andWhereBetween(self.db.raw(`CAST(JSON_UNQUOTE(JSON_EXTRACT(CalculateUserRating(${tableName}.id), "$.average_rating")) AS DECIMAL(3,1))`), [rating_from, rating_to]);
                    }

                    sel.groupBy(`${tableName}.id`)
                        .as('subquery');
                })

            if (filter_by_doc) {
                result.where('user_doc_status', filter_by_doc)
            }

        } else {
            result.select(
                `${tableName}.id`,
                `${tableName}.first_name`,
                `${tableName}.last_name`,
                `${tableName}.email`,
                'company_name',
                `${tableName}.dial_code`,
                this.db.raw(`CASE WHEN ${tableName}.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`),
                `${tableName}.country_code`,
                `${tableName}.phone_number`,
                `${tableName}.commission`,
                `${tableName}.unique_id`,
                `${tableName}.is_active`,
                this.db.raw(`(
                    CASE
                        WHEN COUNT(DISTINCT user_doc.status) = 1 AND MAX(user_doc.status) = 'approved' THEN 'approved'
                        WHEN 'rejected' IN (SELECT DISTINCT status FROM ${this.tableConstants.C2C_USER_DOCUMENTS} WHERE user_id = ${tableName}.id) THEN 'rejected'
                        ELSE 'pending' 
                    END
                ) AS user_doc_status`),
                this.db.raw('COUNT(DISTINCT jobs.id) AS jobs_count'),
                this.db.raw(`CalculateUserRating(${tableName}.id) as rating`)
            )
                .leftJoin(`${self.tableConstants.C2C_JOBS} as jobs`, `jobs.driver_id`, `${tableName}.id`)
                .leftJoin(`${self.tableConstants.C2C_USER_DOCUMENTS} as user_doc`, `user_doc.user_id`, `${tableName}.id`)
                .where(query)
                .groupBy(`${tableName}.id`)
                .orderBy(`${tableName}.id`, 'desc')

            if (limit && offset >= 0) {
              result.limit(limit).offset(offset);
            }

            if (filter_by_doc) {
                result.havingRaw('user_doc_status = ?', [filter_by_doc]);
            }
            if (search) {
                result.where(builder => {
                    builder.where(`${tableName}.first_name`, 'like', `%${search}%`)
                        .orWhere(`${tableName}.last_name`, 'like', `%${search}%`)
                        .orWhere(`${tableName}.email`, 'like', `%${search}%`)
                        .orWhere(`${tableName}.unique_id`, 'like', `%${search}%`)
                        .orWhere(`${tableName}.phone_number`, 'like', `%${search}%`);
                });
            }

            if (rating_from !== undefined && rating_to !== undefined && rating_from !== '' && rating_to !== '') {

                result.whereBetween(this.db.raw(`CAST(JSON_UNQUOTE(JSON_EXTRACT(CalculateUserRating(${tableName}.id), "$.average_rating")) AS DECIMAL(3,1))`), [rating_from, rating_to]);
            }

        }

        if (count === 1) {
            const res = await result;
            return res.length == 0 ? 0 : res[0].driver_count;
        } else {
            return await result;
        }

    }

    fetchDriverDetails(driver_id, tableName = this.table) {
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        var result = this.db(tableName)

        result.select(
            `${tableName}.first_name`,
            `${tableName}.last_name`,
            `${tableName}.email`,
            'company_name',
            `${tableName}.dial_code`,
            this.db.raw(`CASE WHEN ${tableName}.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`),
            `${tableName}.country_code`,
            `${tableName}.phone_number`,
            `${tableName}.commission`,
            'location',
            'latitude',
            'longitude',
            'company_name',
            'unique_id',
            'radius',
            `${tableName}.is_active`,
            this.db.raw(`(
                CASE
                    WHEN COUNT(DISTINCT user_doc.status) = 1 AND MAX(user_doc.status) = 'approved' THEN 'approved'
                    WHEN 'rejected' IN (SELECT DISTINCT status FROM ${this.tableConstants.C2C_USER_DOCUMENTS} WHERE user_id = ${tableName}.id) THEN 'rejected'
                    ELSE 'pending' 
                END
            ) AS user_doc_status`),
            this.db.raw(`CalculateUserRating(${driver_id}) as rating`),
            // this.db.raw(`GROUP_CONCAT(cat.name separator ',') as categories`)
        )
            .leftJoin(`${this.tableConstants.C2C_USER_DOCUMENTS} as user_doc`, `user_doc.user_id`, `${tableName}.id`)
            // .leftJoin(`${this.tableConstants.C2C_DRIVER_SERVICES} as u_service`, `u_service.driver_id`, `${tableName}.id`)
            // .leftJoin(`${this.tableConstants.C2C_CATEGORIES} as cat`, `cat.id`, `u_service.category_id`)
            .where(`${tableName}.id`, driver_id)
            .first()

        return result.then((res) => {
            return res
        })
    }

    fetchReviewList(query = {}, opts = {}, joinKey, joinTable, tableKey, tableName = this.table, limit, offset, count) {
        var q = this.db(tableName);
        if (count === 1) {
            return q.select(this.db.raw('COUNT(*) AS driver_review'))
                .where(query)
                .then((res) => {
                    return res[0].driver_review;
                });
        } else {
            return q.select(this.db.raw(opts))
                .join(joinTable, `${tableName}.${tableKey}`, `${joinTable}.${joinKey}`)
                .orderBy(`${tableName}.id`, 'desc')
                .limit(limit)
                .offset(offset)
                .where(query)
                .then((res) => {
                    return res;
                });
        }
    }

}

module.exports = driverModel;