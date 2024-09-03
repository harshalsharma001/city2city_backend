import BaseModel from '~/models/BaseModel';

class supportModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    fetchSupportList(where, tableName = this.table, limit, offset, count) {
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;


        let result = this.db(tableName)
        if (count === 1) {
            result.count(`${tableName}.id as support_count`)
                .leftJoin(`${this.tableConstants.C2C_USERS} as users`, 'users.id', `${tableName}.user_id`)
                .leftJoin(`${this.tableConstants.C2C_SUPPORT_CATEGORIES} as s_category`, 's_category.id', `${tableName}.support_category_id`)
                .where(where)
        } else {
            result.select(`${tableName}.id`, `${tableName}.user_id`, `${tableName}.support_category_id`, `${tableName}.title`, `${tableName}.description`, 'email', 'first_name', 'last_name', this.db.raw(`CASE WHEN users.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', users.image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`), `s_category.name`, `${tableName}.created_at`, this.db.raw(`CASE WHEN EXISTS (SELECT 1 FROM c2c_replies WHERE c2c_replies.support_id = c2c_supports.id) THEN true ELSE false END AS is_reply`))
                .leftJoin(`${this.tableConstants.C2C_USERS} as users`, 'users.id', `${tableName}.user_id`)
                .leftJoin(`${this.tableConstants.C2C_SUPPORT_CATEGORIES} as s_category`, 's_category.id', `${tableName}.support_category_id`)
                // .innerJoin(`${tableName}, ${tableName}.id, ${this.tableConstants.C2C_REPLIES}.support_id`)
                .where(where)
                .limit(limit)
                .offset(offset)
                .orderBy('id', 'DESC')
        }

        return result.then((res) => {
            if (count === 1) {
                return res.length == 0 ? 0 : res[0].support_count
            } else {
                return res
            }
        })
    }

    fetchSupportData(where, tableName = this.table) {
        return this.db(tableName)

            .leftJoin(`${this.tableConstants.C2C_USERS} as users`, 'users.id', `${tableName}.user_id`)
            .select('users.email', 'title')
            .where(where)
            .first()
            .then((res) => {
                return res;
            });
    }
}

module.exports = supportModel;