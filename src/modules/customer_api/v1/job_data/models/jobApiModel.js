import BaseModel from '~/models/BaseModel';
import tableConstants from '~/constants/tableConstants';
import { CostExplorer } from 'aws-sdk';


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
    async jobList(query = {}, whereinkey, wherein = [], categoryArray = "", date, offset = "") {

        // Define the columns to be selected
        const column = ["job.id", "job.source_location", "job.source_latitude", "job.source_longitude", "job.destination_location", "job.destination_latitude", "job.destination_longitude", "job.availability_date", "job.availability_time",
            "job.job_status", "job.request_status", "v.vehicle_name as vehicle_type_name", "job.category_id", "md1.value_name as helper", "md2.value_name as source_floor_name", "md3.value_name as destination_floor_name", "c.name as category_name",
            this.db.raw(`JSON_LENGTH(add_stop) as stopCount`)];

        let prepareQuery = this.db(`${tableConstants.C2C_JOBS} as job`)
            .select(column)

            .innerJoin(`${tableConstants.C2C_VEHICLE_INFOS} as v`, "v.id", "job.vehicle_type_id")

            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md1`, function () {
                this.on("md1.id", "job.helper_id"); // Helper join
            })
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md2`, function () {
                this.on("md2.id", "job.source_floor_id"); // Source floor join
            })
            .innerJoin(`${tableConstants.C2C_MASTER_DATA} as md3`, function () {
                this.on("md3.id", "job.destination_floor_id"); // Destination floor join
            })

            .innerJoin(`${tableConstants.C2C_CATEGORIES} as c`, "c.id", "job.category_id")

            .innerJoin(`${tableConstants.C2C_JOB_ITEMS} as job_item`, "job_item.job_id", "job.id")


            // .innerJoin(`${tableConstants.C2C_CATEGORIES} as c1`, function () {
            //     this.on("c1.parent_id", "job_item.category_id");
            // })

            // .innerJoin(`${tableConstants.C2C_CATEGORIES} as c2`, function () {
            //     this.on("c2.parent_id", "job.category_id");
            // })

            .where(query)
            .orderBy("job.created_at", "DESC")
        // .groupBy("job_item.id");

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

        //If offset not empty
        if (offset) {
            let limit = 10
            prepareQuery.offset(offset).limit(limit);
        }

        console.log(prepareQuery.toString());
        prepareQuery = prepareQuery.then((res) => {
            return res;
        });
        return prepareQuery;
    }

    async getJobItem(query) {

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

    //Get job item according to job id
    async getItem(whereIn, whereKey) {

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

}
module.exports = jobApiModel;