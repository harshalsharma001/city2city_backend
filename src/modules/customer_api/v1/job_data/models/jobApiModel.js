import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';

class jobApiModel extends BaseModel {

    constructor({ db, logger, commonConstants, commonHelpers }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
        this.commonHelpers = commonHelpers
    }

    /** 
      function to fetch job list
      @query  where condition
    */
    async jobList(query = {}, orQuery = {}, whereinkey, wherein = [], categoryArray = "", date, filter_by_start_date, filter_by_end_date, offset = "", search, andWhere = {}, orWhere = {}, listType, limit) {

        // Define the columns to be selected
        const column = ["job.id", "job.source_location", "job.source_latitude", "job.source_longitude", "job.source_city", "job.source_postal_code", "job.destination_location", "job.destination_latitude", "job.destination_longitude", "job.destination_city", "job.destination_postal_code", "job.new_location", "job.availability_date", "job.availability_time",
            "job.job_status", "job.request_status", "job.amount", "v.vehicle_name as vehicle_type_name", "job.category_id", "md1.value_name as helper", "md2.value_name as source_floor_name", "md3.value_name as destination_floor_name", "c.name as category_name",
            this.db.raw(`JSON_LENGTH(add_stop) as stopCount`),
            this.db.raw(`COALESCE(md2.value_code, 0) + COALESCE(md3.value_code, 0) AS floors`)];

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(column)

            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "job.vehicle_type_id")

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md1`, function () {
                this.on("md1.id", "job.helper_id"); // Helper join
            })
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, function () {
                this.on("md2.id", "job.source_floor_id"); // Source floor join
            })
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, function () {
                this.on("md3.id", "job.destination_floor_id"); // Destination floor join
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")

            .where(function (q) {
                q.where(query).orWhere(orQuery);
            });

        if (orWhere && andWhere) {
            prepareQuery.where(function (q) {
                q.orWhere(andWhere).orWhere(orWhere);
            });
        }
        if (wherein.length > 0) {
            prepareQuery = prepareQuery.whereIn(whereinkey, wherein);

        }
        //For date filter
        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.availability_date) = '${date}'`)
        }

        if (filter_by_start_date && filter_by_end_date) {
            prepareQuery.whereBetween(`job.availability_date`, [filter_by_start_date, filter_by_end_date]);
        }

        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        //If offset not empty
        if (listType == "all") {
            prepareQuery.offset(offset).limit(limit).orderBy("job.availability_date", "asc");
        } else {
            prepareQuery.orderBy("job.availability_date", "DESC")
        }

        if (search && search != "") {
            prepareQuery.andWhere(this.db.raw(search));
        }

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });
        return prepareQuery;
    }

    async jobListCount(query = {}, orQuery = {}, whereinkey, wherein = [], categoryArray = "", date, filter_by_start_date, filter_by_end_date, search, andWhere = {}, orWhere = {}) {

        // Remove the columns to be selected, replace with count
        const column = this.db.raw('COUNT(*) as count');

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(column)

            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "job.vehicle_type_id")

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md1`, function () {
                this.on("md1.id", "job.helper_id"); // Helper join
            })
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, function () {
                this.on("md2.id", "job.source_floor_id"); // Source floor join
            })
            .leftJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, function () {
                this.on("md3.id", "job.destination_floor_id"); // Destination floor join
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")

            .where(function (q) {
                q.where(query).orWhere(orQuery);
            });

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

        if (filter_by_start_date && filter_by_end_date) {
            prepareQuery.whereBetween(`job.availability_date`, [filter_by_start_date, filter_by_end_date]);
        }

        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        if (search && search != "") {
            prepareQuery.andWhere(this.db.raw(search));
        }

        prepareQuery = prepareQuery.then((res) => {
            return res[0].count; // Return the count
        });

        return prepareQuery;
    }

    /** 
      Function to fetch job count
      @query where condition
    */
    async jobCount(query = {}, whereinkey, wherein = [], categoryArray = "", date, filter_by_start_date, filter_by_end_date, search, andWhere = {}, orWhere = {}) {

        // Initialize a query builder with the same base as `jobList`
        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`);

        // Apply joins similar to the `jobList`
        prepareQuery
            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "job.vehicle_type_id")
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md1`, "md1.id", "job.helper_id")
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, "md2.id", "job.source_floor_id")
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, "md3.id", "job.destination_floor_id")
            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")
            .where(query)

        // Apply conditions from the `jobList`
        if (orWhere && andWhere) {
            prepareQuery.where(function (q) {
                q.orWhere(andWhere).orWhere(orWhere);
            });
        }

        if (wherein.length > 0) {
            prepareQuery.whereIn(whereinkey, wherein);
        }

        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.availability_date) = '${date}'`);
        }

        if (filter_by_start_date && filter_by_end_date) {
            prepareQuery.whereBetween(`job.availability_date`, [filter_by_start_date, filter_by_end_date]);
        }

        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        if (search && search !== "") {
            prepareQuery.andWhere(this.db.raw(search));
        }

        // Get the count of records based on the applied conditions
        prepareQuery = prepareQuery.count({ jobCount: 'job.id' });

        prepareQuery = prepareQuery.then((res) => {
            return res[0].jobCount; // Return the count from the response
        });

        return prepareQuery;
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

    async fetchCouponList(query = {}, tableName = this.table) {
        const column = ['id', 'coupon_code', 'coupon_desc', 'value', 'is_active', 'expire_date', 'created_at', 'updated_at'];
        return this.db(tableName)
            .select(column)
            .where(query)
            .orderBy('id', 'desc')
            .andWhere('expire_date', '>=', this.db.raw('CURDATE()'))
            .then((res) => {
                return res;
            });
    }

}
module.exports = jobApiModel;