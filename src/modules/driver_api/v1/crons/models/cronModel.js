import knexConfig from "~/config/knexfile";
import tableConstants from '~/constants/tableConstants';

const db = knexConfig;

class cronModel {

    jobList(query = {}, opts = {}, tableName = this.table, rawQuery) {
        let prepareQuery = db(tableName)
        prepareQuery.select(opts)
        prepareQuery.where(query);

        if (rawQuery !== undefined) {
            prepareQuery = prepareQuery.whereRaw(rawQuery);
        }

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });

        return prepareQuery;
    }


    async getIncompleteProfileDrivers(whereUser = {}, tableName) {
        const columns = ["d.id", "d.first_name", "d.last_name", "d.email"];

        let prepareQuery = db(`${tableName} as d`)
            .select(db.raw('DISTINCT d.id, d.first_name, d.last_name, d.email'))
            .leftJoin(`${tableConstants.C2C_DRIVER_SERVICES} as ds`, "ds.driver_id", "d.id")
            .leftJoin(`${tableConstants.C2C_USER_DOCUMENTS} as dd`, "dd.user_id", "d.id")
            .leftJoin(`${tableConstants.C2C_DRIVER_PRICE_SETTING} as dp`, "dp.driver_id", "d.id")
            .leftJoin(`${tableConstants.C2C_DRIVER_AVAILABILITY} as da`, "da.driver_id", "d.id")
            .leftJoin(`${tableConstants.C2C_USER_VEHICLES} as dv`, function () {
                this.on("dv.user_id", "=", "d.id")
                    .andOn("dv.is_deleted", "=", db.raw("?", [0]));
            })
            .leftJoin(`${tableConstants.C2C_USER_LOCATION} as dl`, "dl.user_id", "d.id")
            .where(function () {
                this.whereNull("ds.driver_id")
                    .orWhereNull("dd.user_id")
                    .orWhereNull("dp.driver_id")
                    .orWhereNull("da.driver_id")
                    .orWhereNull("dv.user_id")
                    .orWhereNull("dl.user_id");
            })
            .andWhere(whereUser)
            .whereRaw("d.radius IS NOT NULL");

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });

        return prepareQuery;
    }

}

module.exports = cronModel;