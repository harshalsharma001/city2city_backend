import BaseModel from '~/models/BaseModel';

class b2bEnquiryModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    fetchb2bEnquiryList(search, limit, offset, tableName = this.table, count) {

        var result = this.db(tableName)

        if (count === 1) {
            result.count(`${tableName}.id as enquiry_count`)
        } else {
            result.select(
                `${tableName}.id`,
                `${tableName}.full_name`,
                `${tableName}.description`,
                `${tableName}.email`,
                `${tableName}.dial_code`,
                `${tableName}.country_code`,
                `${tableName}.phone_number`,
                `${tableName}.company_name`,
                `${tableName}.estimated_stops`,
                `${tableName}.created_at`,
                `md.value_name as category`,
                this.db.raw(`CASE WHEN EXISTS (SELECT 1 FROM c2c_replies WHERE c2c_replies.enquiry_id = c2c_B2B_enquires.id) THEN true ELSE false END AS is_reply`)
            )
                .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md`, `md.id`, `${tableName}.B2B_category_id`)
                .orderBy(`${tableName}.id`, 'desc')
                .limit(limit)
                .offset(offset)
        }

        if (search) {
            result.where(builder => {
                builder.where(`${tableName}.full_name`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.description`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.email`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.phone_number`, 'like', `%${search}%`)
            })
        }

        return result.then((res) => {
            if (count === 1) {
                return res.length == 0 ? 0 : res[0].enquiry_count
            } else {
                return res
            }
        })
    }

}

module.exports = b2bEnquiryModel;