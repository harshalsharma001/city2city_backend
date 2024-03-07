import BaseModel from '~/models/BaseModel';

class driverModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    fetchDriverList(query = {}, search, limit, offset, tableName = this.table, count) {
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        var result = this.db(tableName)

        if (count === 1) {
            result.count(`${tableName}.id as driver_count`)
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
            result.select(this.db.raw('COUNT(DISTINCT jobs.id) AS jobs_count'))
            result.leftJoin(`${this.tableConstants.C2C_JOBS} as jobs`, `jobs.user_id`, `${tableName}.id`)
        }

        result.where(query)
            .groupBy(`${tableName}.id`)
        if (!count) {
            result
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
            console.log('result', result.toString());
            if (count === 1) {
                return res.length == 0 ? 0 : res[0].driver_count
            } else {
                return res
            }
        })
    }

    fetchDriverDetails(driver_id, tableName = this.table) {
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
            .where('id', driver_id)

        return result.then((res) => {
            return res
        })
    }

}

module.exports = driverModel;