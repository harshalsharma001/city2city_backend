import BaseModel from '~/models/BaseModel';

class masterApiModel extends BaseModel {

    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;

    }

    fetchtutorialList(where, tableName = this.table, orderBy = 'desc') {
        const folderPath = this.commonConstants.CATEGORY.ICONS.FILE_UPLOAD_PATH;

        let result = this.db(tableName)
            .select(`${tableName}.id`,`category_id`, `description`, `videos`, `${tableName}.created_at`, `${tableName}.updated_at`, `parent_id`, `name as category_name`, `is_active`, `time`, this.db.raw(`IF(icon != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', icon), icon) AS icon`))
            .orderBy(`${tableName}.id`, orderBy)
            .leftJoin(`${this.tableConstants.C2C_CATEGORIES} as category`, `${tableName}.category_id`, `category.id`)
            .where('is_active', this.commonConstants.STATUS.ACTIVE)
        if (where && where != '') {
            result.where('name', where)
                .first()
        }

        // console.log("result", result.toString());
        return result.then((res) => {
            return res;
        })
    }


}

module.exports = masterApiModel;