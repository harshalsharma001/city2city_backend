import BaseModel from '~/models/BaseModel';

class jobModel extends BaseModel {
    constructor({ db, logger, commonConstants, tableConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
    }

    fetchJobList(driver_id, customer_id, list_for, filter_by_start_date, filter_by_end_date, filter_by_job_status,payment_release="", filter_by_category, filter_by_track_job, search, limit, offset, tableName = this.table, count) {

        var result = this.db(tableName)
        var self = this;
        if (count === 1) {
            result
                .count(`${tableName}.id as job_count`)
                .select(
                    `${tableName}.source_location as source_location`,
                    `${tableName}.destination_location as destination_location`,
                    `customer.first_name as customer_first_name`,
                    `customer.last_name as customer_last_name`,
                    `driver.first_name as driver_first_name`,
                    `driver.last_name as driver_last_name`
                )
                .leftJoin(`${this.tableConstants.C2C_USERS} as driver`, `driver.id`, `${tableName}.driver_id`)
                .leftJoin(`${this.tableConstants.C2C_USERS} as customer`, `customer.id`, `${tableName}.user_id`)
                .leftJoin(
                    this.db.raw(`(SELECT job_id, MAX(id) as latest_track_id FROM ${self.tableConstants.C2C_JOB_TRACKS} GROUP BY job_id) as latest_track`),
                    'latest_track.job_id',
                    `${tableName}.id`
                )
                .leftJoin(
                    `${self.tableConstants.C2C_JOB_TRACKS} as job_track`,
                    'job_track.id',
                    'latest_track.latest_track_id'
                );

            if (filter_by_track_job) {
                result.where(`job_track.action`, filter_by_track_job);
            }

        } else {
            result.select(
                `${tableName}.id`,
                `${tableName}.source_location as source_location`,
                `${tableName}.destination_location as destination_location`,
                `new_location`,
                `source_city`,
                `source_postal_code`,
                `destination_city`,
                `destination_postal_code`,
                `${tableName}.availability_date as date`,
                `${tableName}.payment_status`,
                `${tableName}.add_stop as stops`,
                `${tableName}.job_status`,
                `ct.name`,
                `customer.first_name as customer_first_name`,
                `customer.last_name as customer_last_name`,
                `driver.first_name as driver_first_name`,
                `driver.last_name as driver_last_name`,
                `${tableName}.amount`,
                `job_track.action as track_status`,
                `job_track.created_at as job_complete_date`,
                `payment_release`,
                `payment_summary`,
                `request_status`,
                `is_admin_created`,
                `is_admin_assign`,
                `paid_date`
            )
                .leftJoin(`${this.tableConstants.C2C_CATEGORIES} as ct`, `ct.id`, `${tableName}.category_id`)
                .leftJoin(`${this.tableConstants.C2C_USERS} as driver`, `driver.id`, `${tableName}.driver_id`)
                .leftJoin(`${this.tableConstants.C2C_USERS} as customer`, `customer.id`, `${tableName}.user_id`)
                .leftJoin(`${this.tableConstants.C2C_JOB_TRACKS} as job_track`, function (q) {
                    q.on(`job_track.job_id`, '=', `${tableName}.id`);
                    // Subquery to get the last entry for each job
                    q.on(`job_track.id`, '=', self.db.raw(`(SELECT MAX(id) FROM ${self.tableConstants.C2C_JOB_TRACKS} WHERE job_id = ${tableName}.id)`));
                })
                .orderBy(`${tableName}.id`, 'desc')
                .limit(limit)
                .offset(offset)

            if (filter_by_track_job) {
                result.havingRaw(`track_status = ?`, filter_by_track_job);
            }

        }

        result.groupBy(`${tableName}.id`)

        //For driver job list
        if (list_for == 1) {
            result.where('driver_id', driver_id);
            if (search) {
                result.havingRaw('source_location like ?', [`%${search}%`])
                    .orHavingRaw('destination_location like ?', [`%${search}%`])
                    .orHavingRaw('customer_first_name like ?', [`%${search}%`])
                    .orHavingRaw('customer_last_name like ?', [`%${search}%`])
                    .orHavingRaw('CONCAT(customer_first_name, " ", customer_last_name) like ?', [`%${search}%`]);
            }
        } //For customer job list
        else if (list_for == 2) {
            result.where('user_id', customer_id);
            if (search) {
                if (search) {
                    result.havingRaw('source_location like ?', [`%${search}%`])
                        .orHavingRaw('destination_location like ?', [`%${search}%`])
                        .orHavingRaw('driver_first_name like ?', [`%${search}%`])
                        .orHavingRaw('driver_last_name like ?', [`%${search}%`])
                        .orHavingRaw('CONCAT(driver_first_name, " ", driver_last_name) like ?', [`%${search}%`]);
                }
            }
        } else {
            if (search) {
                if (search) {
                    result.havingRaw('source_location like ?', [`%${search}%`])
                        .orHavingRaw('destination_location like ?', [`%${search}%`])
                        .orHavingRaw('customer_first_name like ?', [`%${search}%`])
                        .orHavingRaw('customer_last_name like ?', [`%${search}%`])
                        .orHavingRaw('driver_first_name like ?', [`%${search}%`])
                        .orHavingRaw('driver_last_name like ?', [`%${search}%`])
                        .orHavingRaw('CONCAT(customer_first_name, " ", customer_last_name) like ?', [`%${search}%`])
                        .orHavingRaw('CONCAT(driver_first_name, " ", driver_last_name) like ?', [`%${search}%`]);
                }
            }
        }

        if (filter_by_start_date && filter_by_end_date) {
            result.whereBetween(`${tableName}.availability_date`, [filter_by_start_date, filter_by_end_date]);
        }

        if (filter_by_category) {
            result.where(`${tableName}.category_id`, filter_by_category);
        }

        if (filter_by_job_status) {
            result.where(`${tableName}.job_status`, filter_by_job_status);
        }
       
        if (filter_by_job_status === this.commonConstants.JOB.PAYMENT_STATUS.COMPLETE) {
            if (payment_release) {
                if (payment_release === this.commonConstants.JOB.PAYMENT_STATUS.RELEASE_PAYMENT) {
                    result.where(`${tableName}.payment_release`, this.commonConstants.JOB.PAYMENT_STATUS.RELEASE_PAYMENT);
                } else if (payment_release === this.commonConstants.JOB.PAYMENT_STATUS.PENDING) {
                    result.where((builder) => {
                        builder
                            .where(`${tableName}.payment_release`, this.commonConstants.JOB.PAYMENT_STATUS.REQUEST_PAYMENT)
                            .orWhereNull(`${tableName}.payment_release`);
                    });
                }
            }
        }
        return result.then((res) => {
            if (count === 1) {
                return res.length == 0 ? 0 : res.length
            } else {
                return res
            }
        })
    }

    fetchJobDetail(job_id, tableName = this.table) {
        const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        const vehFolderPath = this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH;

        try {
            var result = this.db(tableName)
            result.select(
                `${tableName}.id`,
                `${tableName}.source_location`,
                `${tableName}.source_latitude`,
                `${tableName}.source_longitude`,
                `new_location`,
                `new_latitude`,
                `new_longitude`,
                `source_city`,
                `source_postal_code`,
                `md1.value_name as source_property`,
                `md2.value_name as source_floor_name`,
                `${tableName}.is_source_lift`,
                `${tableName}.destination_location`,
                `${tableName}.destination_latitude`,
                `${tableName}.destination_longitude`,
                `destination_city`,
                `destination_postal_code`,
                `md3.value_name as destination_property`,
                `md4.value_name as destination_floor_name`,
                `${tableName}.is_destination_lift`,
                `${tableName}.availability_date`,
                `${tableName}.availability_time`,
                `helper.value_name as helper_type`,
                `${tableName}.payment_status`,
                `${tableName}.add_stop as stops`,
                `${tableName}.job_status`,
                `veh.vehicle_name`,
                this.db.raw(`IF(veh.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${vehFolderPath}/', veh.vehicle_image), veh.vehicle_image) AS vehicle_image`),
                `ct.name`,
                `customer.first_name as customer_first_name`,
                `customer.last_name as customer_last_name`,
                `customer.email as customer_email`,
                this.db.raw(`CASE WHEN customer.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', customer.image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS customer_profile_image`),
                `driver.first_name as driver_first_name`,
                `driver.last_name as driver_last_name`,
                `driver.email as driver_email`,
                this.db.raw(`CASE WHEN driver.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', driver.image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS driver_profile_image`),
                `${tableName}.amount`,
                `estimated_time`,
                `driver_id`,
                `total_distance`,
                `payment_summary`,
                `payment_release`,
                `request_status`,
                `is_admin_created`,
                `is_admin_assign`,
            )
                .where(`${tableName}.id`, job_id)
                .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md1`, `md1.id`, `${tableName}.source_property_type_id`)
                .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md2`, `md2.id`, `${tableName}.source_floor_id`)
                .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md3`, `md3.id`, `${tableName}.destination_property_type_id`)
                .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md4`, `md4.id`, `${tableName}.destination_floor_id`)
                .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as helper`, `helper.id`, `${tableName}.helper_id`)
                .leftJoin(`${this.tableConstants.C2C_VEHICLE_INFOS} as veh`, `veh.id`, `${tableName}.vehicle_type_id`)
                .leftJoin(`${this.tableConstants.C2C_CATEGORIES} as ct`, `ct.id`, `${tableName}.category_id`)
                .leftJoin(`${this.tableConstants.C2C_USERS} as driver`, `driver.id`, `${tableName}.driver_id`)
                .leftJoin(`${this.tableConstants.C2C_USERS} as customer`, `customer.id`, `${tableName}.user_id`)
                .first();

            return result.then((res) => {
                return res
            })
        } catch (error) {
            // Handle any errors appropriately, such as logging or throwing
            console.error("Error fetching job detail:", error);
            throw error;
        }
    }

    fetchJobItems(job_id, tableName = this.table) {
        var result = this.db(tableName)
            .select(`category_name`,
                `item_name as item`,
                `is_custom_item`,
                `quantity`,
                `width`,
                `height`,
                `depth`,
                `md1.value_name as unit`,
                `estimated_weight`,
                `md2.value_name as weight_unit`)
            .where(`${tableName}.job_id`, job_id)
            .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md1`, `md1.id`, `${tableName}.unit`)
            .leftJoin(`${this.tableConstants.C2C_MASTER_DATA} as md2`, `md2.id`, `${tableName}.weight_unit`)

        return result.then((res) => {
            return res
        })

    }

}

module.exports = jobModel;