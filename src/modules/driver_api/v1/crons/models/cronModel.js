import knexConfig from "~/config/knexfile";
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
}

module.exports = cronModel;