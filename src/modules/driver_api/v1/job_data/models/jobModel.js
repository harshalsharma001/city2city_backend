import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';

class jobModel extends BaseModel {

    constructor({ db, logger, commonConstants, DateTimeUtil }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.DateTimeUtil = DateTimeUtil;
    }

    /** 
      function to fetch job list
      @query  where condition
    */
    async jobList(query = {}, whereinkey, wherein = [], categoryArray = "", date, filter_by_start_date, filter_by_end_date, offset = "", source_latitude = "", source_longitude = "", location = "", redius = "", search, orWhere, andWhere, listType, limit) {

        const formattedDate = this.DateTimeUtil.getCurrentDate();
        const formattedTime = this.DateTimeUtil.getCurrentTime();

        // Define the columns to be selected
        var column = ["job.id", "job.source_location", "job.source_latitude", "job.source_longitude", "job.source_city", "job.source_postal_code", "job.destination_location", "job.destination_latitude", "job.destination_longitude", "job.destination_city", "job.destination_postal_code", "job.new_location", "job.new_latitude", "job.new_longitude", "job.availability_date", "job.availability_time", "job.job_status", "job.request_status", "job.category_id", "md.value_name as helper", "c.name as category_name", "vi.vehicle_name", this.db.raw(`JSON_LENGTH(add_stop) as stopCount`), this.db.raw(`COALESCE(md2.value_code, 0) + COALESCE(md3.value_code, 0) AS floors`), "amount", "payment_release", "u.first_name as customer_first_name", "u.last_name as customer_last_name", "job.is_admin_assign", "job.is_admin_created", "payment_summary"];

        if (listType == 'none') {
            column = ["payment_summary"];
        }

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(column)

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md`, "md.id", "job.helper_id")

            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, function () {
                this.on("md2.id", "job.source_floor_id"); // Source floor join
            })
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, function () {
                this.on("md3.id", "job.destination_floor_id"); // Destination floor join
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")

            // .innerJoin(`${tableConstants.C2C_USERS} as u`, "u.id", "job.user_id")
            .leftJoin(`${tableConstants.C2C_USERS} as u`, "u.id", "job.user_id")

            .leftJoin(`${tableConstants.C2C_JOB_ASSIGNMENTS} as ja`, "ja.job_id", "job.id")

            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as vi`, "vi.id", "job.vehicle_type_id")
        // .leftJoin(`${tableConstants.C2C_USER_LOCATION} as user_location`, "user_location.user_id", "job.driver_id")

        prepareQuery.where(function (q) {
            q.where(query);
            if (orWhere && andWhere) {
                q.orWhere(orWhere);
            }
        })

        if (wherein.length > 0) {
            prepareQuery = prepareQuery.whereIn(whereinkey, wherein);

        }
        //For date filter
        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.availability_date) = '${date}'`)
        }
        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        if (source_latitude !== undefined && source_latitude !== "" && source_longitude !== undefined && source_longitude !== "" && redius != undefined && redius != "") {
            const distanceColumn = `HaversineDistance(job.source_latitude, job.source_longitude, '${source_latitude}', '${source_longitude}') AS distance`;
            prepareQuery.select(this.db.raw(distanceColumn))
            prepareQuery.havingRaw(`distance <= ${redius}`)
        }

        if (filter_by_start_date && filter_by_end_date) {
            prepareQuery.whereBetween(`job.availability_date`, [filter_by_start_date, filter_by_end_date]);
        }

        //If offset not empty
        if (listType == "all") {

            prepareQuery.offset(offset).limit(limit).orderBy("job.availability_date", "asc");
        } else {
            prepareQuery.orderBy("job.availability_date", "DESC")
        }

        if (listType == "pending") {
            prepareQuery.whereRaw("CONCAT(job.availability_date, ' ', job.availability_time) >= ?", `${formattedDate} ${formattedTime}`)
        }

        if (search && search != "") {
            prepareQuery.andWhere(this.db.raw(search));
        }

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });
        return prepareQuery;
    }

    async countJobs(query = {}, whereinkey, wherein = [], categoryArray = "", date, filter_by_start_date, filter_by_end_date, offset = "", source_latitude = "", source_longitude = "", location = "", redius = "", search, orWhere, andWhere) {
        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .count('* as total')
            .where(query)

        if (orWhere && andWhere) {
            prepareQuery.where(function (q) {
                q.orWhere(andWhere).orWhere(orWhere);
            });
        }

        if (wherein.length > 0) {
            prepareQuery = prepareQuery.whereIn(whereinkey, wherein);
        }

        // For date filter
        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.availability_date) = '${date}'`);
        }

        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        if (source_latitude !== undefined && source_latitude !== "" && source_longitude !== undefined && source_longitude !== "" && redius != undefined && redius != "") {
            const distanceColumn = `HaversineDistance(job.source_latitude, job.source_latitude, '${source_longitude}', '${source_longitude}') AS distance`;
            prepareQuery.select(this.db.raw(distanceColumn));
            prepareQuery.havingRaw(`distance <= ${redius}`);
        }

        if (filter_by_start_date && filter_by_end_date) {
            prepareQuery.whereBetween(`job.availability_date`, [filter_by_start_date, filter_by_end_date]);
        }

        if (search && search != "") {
            prepareQuery.andWhere(this.db.raw(search));
        }

        const countResult = await prepareQuery.first();
        return countResult.total;
    }


    async getJobItem(whereIn, whereKey) {

        try {

            // Define the columns to be selected
            const column = ["c1.name as subcategory", "c2.name as inner_sub_category", "job_item.job_id"];

            const res = this.db(`${tableConstants.C2C_JOB_ITEMS} as job_item`)
                .select(column)

                .innerJoin(`${tableConstants.C2C_CATEGORIES} as c1`, function () {
                    this.on("c1.id", "job_item.category_id");
                })

                .innerJoin(`${tableConstants.C2C_CATEGORIES} as c2`, function () {
                    this.on("c2.id", "job_item.item_id");
                })
                .whereIn(whereKey, whereIn)

            const result = await res;
            return result;

        } catch (error) {
            return error;
        }
    }

    //Get job item for job details
    async getItem(query) {

        try {

            // Define the columns to be selected
            const column = ["quantity", "width", "height", "depth", "unit", "estimated_weight", "weight_unit", "c1.name as subcategory", "c2.name as inner_sub_category"];

            const res = this.db(`${tableConstants.C2C_JOB_ITEMS} as job_item`)
                .select(column)

                .innerJoin(`${tableConstants.C2C_CATEGORIES} as c1`, function () {
                    this.on("c1.id", "job_item.category_id");
                })

                .innerJoin(`${tableConstants.C2C_CATEGORIES} as c2`, function () {
                    this.on("c2.id", "job_item.item_id");
                })
                .where(query)

            const result = await res;
            return result;

        } catch (error) {
            return error;
        }
    }

    async getItemData(whereIn, whereKey) {

        try {

            // Define the columns to be selected
            const column = ["category_name as subcategory", "item_name as item", "is_custom_item", "quantity", "width", "height", "depth", "unit", "estimated_weight", "weight_unit"];

            const res = this.db(`${tableConstants.C2C_JOB_ITEMS} as job_item`)
                .select(column)
                .whereIn(whereKey, whereIn)

            const result = await res;
            return result;

        } catch (error) {
            return error;
        }
    }


    /** 
      function to fetch cancel job list
      @query  where condition
    */
    async cancelJobList(query = {}, orQuery = {}, wherNot = {}, categoryArray = "", date, offset = "", source_latitude = "", source_longitude = "", location = "", redius = "", search = "", driverId) {

        const formattedDate = this.DateTimeUtil.getCurrentDate();
        const formattedTime = this.DateTimeUtil.getCurrentTime();

        const distanceColumn = `HaversineDistance(job.source_latitude, job.source_longitude, u2.latitude, u2.longitude) AS distance`;

        const column = `
        job.id, 
        job.source_location, 
        job.source_latitude, 
        job.source_longitude, 
        job.source_city,
        job.source_postal_code,
        job.destination_location, 
        job.destination_latitude, 
        job.destination_longitude, 
        job.destination_city,
        job.destination_postal_code,
        job.new_location,
        job.new_latitude,
        job.new_longitude,
        job.availability_date, 
        job.availability_time, 
        ${this.db.raw(`
            (
                CASE 
                WHEN request_status = 'reject_driver' THEN 'pending'
                WHEN job_status = 'cancel_driver'  THEN 'pending'
                ELSE request_status
                END 
            ) AS request_status
          `)}, 
        ${this.db.raw(`
            (
                CASE 
                WHEN job_status = 'cancel_driver' THEN 'pending'
                ELSE job_status
                END 
            ) AS job_status
          `)},
        job.category_id, 
        vi.vehicle_name,
        job.is_admin_assign, 
        md.value_name as helper, 
        c1.name as category_name, 
        JSON_LENGTH(add_stop) as stopCount, 
        COALESCE(md2.value_code, 0) + COALESCE(md3.value_code, 0) AS floors,
        amount, 
        payment_release, 
        u1.first_name as customer_first_name, 
        u1.last_name as customer_last_name, 
        u2.radius, 
        ${distanceColumn}, 
        driver_avail.time_slots, 
        job.is_admin_assign, 
        job.is_admin_created, 
        job.payment_summary, 
        ${this.db.raw(`
          (
            CASE
              WHEN COUNT(DISTINCT ud.status) = 1 AND MAX(ud.status) = 'approved' THEN 'approved'
              WHEN 'rejected' IN (SELECT DISTINCT status FROM ${tableConstants.C2C_USER_DOCUMENTS} WHERE user_id = u2.id) THEN 'rejected'
              ELSE 'pending' 
            END
          ) AS user_doc_status
        `)}
      `;

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(this.db.raw(column))

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md`, "md.id", "job.helper_id")
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, function () {
                this.on("md2.id", "job.source_floor_id"); // Source floor join
            })
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, function () {
                this.on("md3.id", "job.destination_floor_id"); // Destination floor join
            })
            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c1`, function () {
                this.on("c1.id", "job.category_id");
            })

            .leftJoin(`${tableConstants.C2C_USERS} as u1`, function () {
                this.on("u1.id", "job.user_id");
            })

            .innerJoin(`${tableConstants.C2C_USERS} as u2`, function () {
                this.on("u2.id", driverId);
            })

            .innerJoin(`${tableConstants.C2C_DRIVER_PRICE_SETTING} as dps`, "dps.driver_id", "u2.id")

            .innerJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds`, "ds.driver_id", "u2.id")

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c2`, function () {
                this.on("c2.id", "ds.category_id");
            })

            .innerJoin(`${tableConstants.C2C_DRIVER_AVAILABILITY} as driver_avail`, "driver_avail.driver_id", "u2.id")

            .innerJoin(`${tableConstants.C2C_USER_VEHICLES} as uv`, "uv.user_id", "u2.id")
            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as vi`, "vi.id", "job.vehicle_type_id")
            .innerJoin(`${tableConstants.C2C_USER_DOCUMENTS} AS ud`, 'ud.user_id', "u2.id")
            .where(function () {
                this.where(query)
                    .orWhere(orQuery)
            })
            .andWhere("ds.status", 'approved')
            .andWhere("uv.status", 'approved')
            .andWhere("uv.is_deleted", this.commonConstants.STATUS.NOT_DELETED)
            .whereNot(wherNot)
            .whereRaw(`days = DAYNAME(availability_date) AND availability_date >= '${formattedDate}' AND c2.id = job.category_id AND dps.vehicle_type_id = job.vehicle_type_id`)
            .whereRaw("CONCAT(job.availability_date, ' ', job.availability_time) >= ?", `${formattedDate} ${formattedTime}`)
            .havingRaw(`distance <= u2.radius AND distance <= ${this.commonConstants.DEFAULT_REDIUS} AND user_doc_status = 'approved'`)

        if (source_latitude !== undefined && source_latitude !== "" && source_longitude !== undefined && source_longitude !== "" && redius != undefined && redius != "") {
            const distance = source_latitude && source_longitude ?
                `HaversineDistance(job.source_latitude, job.source_longitude, '${source_latitude}', '${source_longitude}') AS dis` :
                'NULL AS dis';
            prepareQuery.select(this.db.raw(distance))
            prepareQuery.havingRaw(`dis <= ${redius}`)
        }
        // prepareQuery.havingRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].start_time')) <= job.availability_time
        //         AND JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].end_time')) >= job.availability_time
        //     OR (JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].start_time')) <= job.availability_time
        //         AND JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].end_time')) >= job.availability_time)`)


        prepareQuery.andWhere(function () {
            this.where(function () {
                this.whereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].start_time')) <= job.availability_time`)
                    .andWhereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[0].end_time')) >= job.availability_time`);
            }).orWhere(function () {
                this.whereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].start_time')) <= job.availability_time`)
                    .andWhereRaw(`JSON_UNQUOTE(JSON_EXTRACT(time_slots, '$[1].end_time')) >= job.availability_time`);
            });
        })
        prepareQuery.whereNotExists(function () {
            this.select(1)
                .from(`${tableConstants.C2C_JOB_CANCELLATIONS} as jc`)
                .whereRaw('jc.job_id = job.id')
                .andWhere('jc.driver_id', driverId);
        })
            .orderBy("job.availability_date", "DESC")
            .groupBy('job.id', 'u2.id')

        //For date filter
        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.availability_date) = '${date}'`)
        }
        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        //If offset not empty
        if (offset) {
            let limit = 10
            prepareQuery.offset(offset).limit(limit);
        }

        if (search && search != "") {

            var search_value = search.trim();
            var search_query = `
                        (u1.first_name LIKE '%${search_value}%' OR u2.last_name LIKE '%${search_value}%' OR source_location LIKE '%${search_value}%' OR destination_location LIKE '%${search_value}%')`;

            prepareQuery.andWhere(this.db.raw(search_query));
        }
        prepareQuery = prepareQuery.then((res) => {
            return res;
        });
        return prepareQuery;
    }

    /** 
      function to fetch monthly jobs date list
      @query  where condition
    */
    async monthlyJobsDate(where, reqQuery) {
        try {
            //Define job status
            const jobStatus = this.commonConstants.JOB.JOB_STATUS

            const res = this.db(`${tableConstants.C2C_JOBS} as job`)
                .select(this.db.raw("DATE_FORMAT(availability_date, '%Y-%m-%d') as date"))
                .where(where)
                .andWhere(function () {
                    this.where('job_status', jobStatus.PENDING)
                        .orWhere('job_status', jobStatus.INPROGRESS)
                })
                .andWhereRaw(`EXTRACT(MONTH FROM availability_date) = ?`, [reqQuery.month])
                .andWhereRaw(`EXTRACT(YEAR FROM availability_date) = ?`, [reqQuery.year])
                .groupBy('availability_date');

            const result = await res;

            const jobDates = result.map(row => row.date);

            return { jobDates };

        } catch (error) {
            return error;
        }
    }


}

module.exports = jobModel