import BaseModel from '~/models/BaseModel';

class customerModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    fetchCustomerList(query = {}, search, limit, offset, tableName = this.table, count) {
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        var result = this.db(tableName)

        if (count === 1) {
            result.count(`${tableName}.id as customer_count`)
        } else {
            result.select(
                `${tableName}.id`,
                `${tableName}.first_name`,
                `${tableName}.last_name`,
                `${tableName}.email`,
                `${tableName}.dial_code`,
                this.db.raw(`CASE WHEN ${tableName}.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`),
                `${tableName}.country_code`,
                `${tableName}.phone_number`,
                `${tableName}.is_active`
            )
            result.count(`jobs.id as jobs_count`)
        }

        if (!count) {
            result.leftJoin(`${this.tableConstants.C2C_JOBS} as jobs`, `jobs.user_id`, `${tableName}.id`)
        }

        result.where(query)

        if (!count) {
            result
                .groupBy(`${tableName}.id`)
                .orderBy(`${tableName}.id`, 'desc')
                .limit(limit)
                .offset(offset)
        }

        if (search) {
            result.where(builder => {
                builder.where(`${tableName}.first_name`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.last_name`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.email`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.phone_number`, 'like', `%${search}%`)
            })
        }

        return result.then((res) => {
            if (count === 1) {
                return res.length == 0 ? 0 : res[0].customer_count
            } else {
                return res
            }
        })
    }

    fetchCustomerDetails(customer_id, tableName = this.table) {
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        var result = this.db(tableName)

        result.select(
            `${tableName}.first_name`,
            `${tableName}.last_name`,
            `${tableName}.email`,
            `${tableName}.dial_code`,
            this.db.raw(`CASE WHEN ${tableName}.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`),
            `${tableName}.country_code`,
            `${tableName}.phone_number`,
            `${tableName}.is_active`
        )
            .where('id', customer_id)
            .first()

        return result.then((res) => {
            return res
        })
    }

}

module.exports = customerModel;