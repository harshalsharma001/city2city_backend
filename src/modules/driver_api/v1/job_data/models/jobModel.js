import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';

class jobModel extends BaseModel {
    
    constructor({ db, logger, commonConstants }) {
        super();
        this.db = db;
        this.logger = logger;
        this.commonConstants = commonConstants;
    }

    /** 
      function to fetch job list
      @query  where condition
    */
      async jobList(query = {}, whereinkey, wherein = [], categoryArray = "", date, offset = "", source_latitude = "", source_longitude = "", location = "", redius = "", search) {

        // Define the columns to be selected
        const column = ["job.id", "job.source_location", "job.source_latitude", "job.source_longitude", "job.destination_location", "job.destination_latitude", "job.destination_longitude", "job.availability_date", "job.availability_time",
            "job.job_status", "job.request_status", "job.category_id", "md.value_name as helper", "c.name as category_name",
            this.db.raw(`JSON_LENGTH(add_stop) as stopCount`), "amount", "payment_release", "u.first_name as customer_first_name", "u.last_name as customer_last_name" ];

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(column)

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md`, "md.id", "job.helper_id")

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")

            .innerJoin(`${tableConstants.C2C_USERS} as u`, "u.id", "job.user_id")

            .where(query)
            .orderBy("job.created_at", "DESC")
        // .groupBy("job_item.id");
       
        if (wherein.length > 0) {
            prepareQuery = prepareQuery.whereIn(whereinkey, wherein);

        }
        //For date filter
        if (date !== undefined && date !== "") {
            prepareQuery.whereRaw(`date(job.created_at) = '${date}'`)
        }
        // For category filter
        if (categoryArray.length > 0) {
            prepareQuery.whereIn('job.category_id', categoryArray);
        }

        if (source_latitude !== undefined && source_latitude !== "" && source_longitude !== undefined && source_longitude !== "") {
            // const distanceColumn = source_latitude && source_longitude ?
            // `HaversineDistance('${source_latitude}', '${source_longitude}', latitude, longitude) AS distance` :
            // 'NULL AS distance';
            // prepareQuery.select(distanceColumn)
            // prepareQuery.havingRaw(`distance <= '${redius}'`)
        }
      
       

        //If offset not empty
        if( offset ) {
            let limit = 10
            prepareQuery.offset(offset).limit(limit);
        }

        if (search && search != "") {
            prepareQuery.andWhere(this.db.raw(search));
          }

        // console.log(prepareQuery.toString());
        prepareQuery = prepareQuery.then((res) => {
            return res;
        });
        return prepareQuery;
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
}

module.exports = jobModel