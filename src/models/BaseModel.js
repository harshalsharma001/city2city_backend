import knexConfig from "~/config/knexfile";
import commonConstants from "../constants/commonConstants";
import tableConstants from "../constants/tableConstants";
const db = knexConfig;

/**
 * define base model
 */
class BaseModel {

    /**
     * Get a all rows from table.
     *
     * @param {String} tableName The query to match against.
     */
    fetchAll(tableName = this.table, orderBy = 'asc') {
        return db(tableName)
            .select()
            .orderBy('id', orderBy)
            .then((res) => {
                return res;
            });
    }

    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {String} tableName The query to match against.
     * @returns {Array} An array holding resultant models.
     */
    fetchObj(query = {}, tableName = this.table, orderBy = 'asc', search) {
        var result = db(tableName)
            .select()
            .where(query)
        if (search) {
            result.where(builder => {
                builder.where(`${tableName}.first_name`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.email`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.last_name`, 'like', `%${search}%`)
            })
        }

        return result
    }


    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {String} tableName The query to match against.
     * @returns {Array} An array holding resultant models.
     */
    fetchJoinObj(query = {}, joinKey, joinTable, tableKey, tableName = this.table, first = true) {
        var result = db(tableName)
            .select(db.raw(`*`))
            .join(joinTable, `${tableName}.${tableKey}`, `${joinTable}.${joinKey}`)
            .where(query)
        if (first == true) {

            result.first()
        }
        return result;
        // .then((res) => {
        //     return res;
        // });

    }

    /**
         * Get a collection of models matching a given query.
         *
         * @param {Object} query The query to match against.
         * @param {String} tableName The query to match against.
         * @returns {Array} An array holding resultant models.
         */
    fetchJoinObjWithSelectedFields(query = {}, opts = {}, joinKey, joinTable, tableKey, tableName = this.table) {
        return db(tableName)
            .select(db.raw(opts))
            .join(joinTable, `${tableName}.${tableKey}`, `${joinTable}.${joinKey}`)
            .where(query)
            .then((res) => {
                return res;
            });

    }

    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {String} tableName The query to match against.
     * @returns {Array} An array holding resultant models.
     */
    // fetchFirstObj(query = {}, tableName = this.table, queryNot = {}) {
    //     // let prepareQuery = db(tableName)

    //         let prepareQuery = db(tableName)
    //         prepareQuery.select()
    //         prepareQuery.where(query)
    //         prepareQuery.whereNot(queryNot)
    //         prepareQuery.first()
    //          prepareQuery.then((res) => {
    //         return res;
    //     });
    //     return prepareQuery;

    // }




    /**
     * Get a collection of models matching a given query.
    *
    * @param {Object} query The query to match against.
    * @param {String} tableName The query to match against.
    * @returns {Array} An array holding resultant models.
    */
    fetchFirstObj(query = {}, tableName = this.table, orQuery = {}, queryNot = {}) {
        let prepareQuery = db(tableName)
        prepareQuery.select()
        prepareQuery.where(query)
        prepareQuery.orWhere(orQuery)
        prepareQuery.whereNot(queryNot)
        prepareQuery.first();

        return prepareQuery;
    }

    fetchAllObjWithConditions(query = {}, opts = {}, tableName = this.table, queryNot = {}) {
        let prepareQuery = db(tableName)
        prepareQuery.select(db.raw(opts))
        prepareQuery.where(query)
        prepareQuery.whereNot(queryNot)

        return prepareQuery;
    }

    fetchLastObj(query = {}, tableName = this.table) {
        let prepareQuery = db(tableName)
        prepareQuery.select()
        prepareQuery.where(query)
        prepareQuery.orderBy('id', 'desc')
        prepareQuery.first();

        return prepareQuery;
    }


    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {Object} opts Options.
     * @param {String} tableName The query to match against.
     * @returns {Array} An array holding resultant models.
     */
    fetchObjWithSingleRecord(query = {}, opts = {}, tableName = this.table, queryNot = {}) {

        return db(tableName)
            .select(db.raw(opts))
            .where(query)
            .whereNot(queryNot)
            .first()
            .then((row) => {

                return row;
            });
    }

    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {Object} opts Options.
     * @param {String} tableName The query to match against.
     * @param {Object} orderby
     * @param {Object} order
     * @returns {Array} An array holding resultant models.
     */
    fetchObjWithSelectedFields(query = {}, opts = {}, tableName = this.table, orderby, order) {
        let prepareQuery = db(tableName)
        prepareQuery.select(opts)
        prepareQuery.where(query);

        if (orderby !== undefined && order !== undefined) {
            prepareQuery = prepareQuery.orderBy(orderby, order);
        }

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });

        return prepareQuery;
    }



    /**
 * Get a collection of models matching a given query.
 *
 * @param {Object} query The query to match against.
 * @param {Object} opts Options.
 * @param {String} tableName The query to match against.
 * @param {Object} orderby
 * @param {Object} order
 * @returns {Array} An array holding resultant models.
 */
    fetchObjWithSelectedFieldsRow(query = {}, opts = {}, tableName = this.table, orderby, order) {
        let prepareQuery = db(tableName)
        prepareQuery.select(db.raw(opts))
        prepareQuery.where(query);

        if (orderby !== undefined && order !== undefined) {
            prepareQuery = prepareQuery.orderBy(orderby, order);
        }

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });

        return prepareQuery;
    }

    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {Object} opts Options.
     * @param {String} tableName The query to match against.
     * @param {Object} orderBy Order by.
     * @param {String} order Order.
     * @returns {Array} An array holding resultant models.
     */
    fetchObjWithSelectedFieldsOrderBy(query = {}, opts = {}, tableName = this.table, orderBy, order) {
        return db(tableName)
            .select(opts)
            .where(Util.toSnake(query))
            .orderBy(orderBy, order)
            .map((res) => {
                return res;
            });
    }

    /**
     * Get a collection of models matching a given query.
     *
     * @param {Object} query The query to match against.
     * @param {Object} wherein The query to match against.
     * @param {String} tableName The query to match against.
     * @returns {Array} An array holding resultant models.
     */
    fetchObjWhereIn(query = {}, whereinkey, wherein = [], tableName = this.table, list_type = 'inactive') {
        let prepareQuery = db(tableName)
        prepareQuery.select()
        prepareQuery.where(query);

        if (wherein.length > 0) {
            prepareQuery = prepareQuery.whereIn(whereinkey, wherein);

        }

        if (list_type == 'active') {
            prepareQuery.where('is_active', commonConstants.STATUS.ACTIVE)
        }

        prepareQuery = prepareQuery.then((res) => {
            return res;
        });

        return prepareQuery;

    }

    /**
     * Inserts a new model into the database then returns an instantiation of the model.
     *
     * @param {Object} properties The Model properties.
     * @param {String} tableName The query to match against.
     * @returns {*} An instantiation of the model.
     */
    createObj(insertdata, tableName = this.table) {
        let prepareQuery = insertdata;

        return db(tableName)
            .insert(prepareQuery);


    }

    /**
     * Saves the properties currently set on the model.
     *
     * @param {Object} properties The properties to update.
     * @param {Object} query Where clause for updating.
     * @param {String} tableName The query to match against.
     * @returns {Array} A collection of the updated models.
     */
    updateObj(properties, query = {}, tableName = this.table) {
        return db(tableName)
            .update(properties)
            .where(query)
            .then((res) => {
                return res;
            });
    }

    /**
     * Delete the records against query on the model.
     *
     * @param {Object} query Where clause for delete data.
     * @param {String} tableName The Table name to match against.
     * @returns {Array} A collection of the updated models.
     */
    deleteObj(query = {}, tableName = this.table) {

        return db(tableName)
            .where(query)
            .del()
            .then((res) => {
                return res;
            });
    }

    /**
     * Delete the records against query on the model.
     *
     * @param {Object} query Where clause for delete data.
     * @param {String} tableName The Table name to match against.
     * @returns {Array} A collection of the updated models.
     */
    deleteObjWhereNot(query = {}, tableName = this.table) {

        return db(tableName)
            .whereNot(query)
            .del()
            .then((res) => {
                return res;
            });
    }

    /**
     * Asynchronous function to delete records from a specified database table.
     *
     * @param {string} tableName - The name of the database table from which records will be deleted.
     * @param {Array} ids - An array of identifiers (e.g., primary keys) specifying the records to delete.
     * @param {string} columnName - The name of the column representing the identifier in the database table.
     * @returns {Promise} - A promise representing the completion of the delete operation.
    */
    async deleteData(tableName, ids, columnName, where = {}) {
        return this.db(tableName).whereIn(columnName, ids).where(where).del();
    }

    /**
     * Saves the properties currently set on the model.
     *
     * @param {String} tableName The query to match against.
     * @param {Object} query The properties to update.
     * @returns {Array} A collection of the updated models.
     */
    getCount(tableName = this.table, query = {}) {
        return db(tableName)
            .count({
                "count": "*"
            })
            .where(query)
            .then((res) => {

                return res[0].count;
            });
    }

    // Query to truncate table
    async truncateTable(tableName) {
        return db.raw('SET foreign_key_checks = 0')
            .then(function (res) {
                return db.truncate(tableName)
                    .then(function (res) {
                        return db.raw('SET foreign_key_checks = 1');

                    });
            }).catch((err) => {
                return err;
            });
    }


    /*
    * check is email used 
    @query  where condition
    */
    checkIsEmailUsed = (query, table) => {
        if (table === undefined) {
            table = tableConstants.PH_USERS;
        }
        return db(table)
            .select('*')
            .where(query)
            .first();
    }


    /**
     * checking admin existance with userID and DeviceId
     * @param {*} query 
     * @returns 
     */
    async checkAdminExistWithDevice(query) {
        const queryResult = await db.raw(`CALL admin_exist_with_device(?,?)`, [query.id, query.device_id]);
        return queryResult[0][0][0];
    }


    /**
     * checking user existance with userID and DeviceId
     * @param {*} query 
     * @returns 
     */
    async checkUserExistWithDevice(query) {
        const queryResult = await db.raw(`CALL user_exist_with_device(?,?)`, [query.user_id, query.device_id]);
        return queryResult[0][0][0];
    }


    /**
     * truncate all the tables
     * @returns 
     */
    async truncateTables() {
        const queryResult = await db.raw(`CALL truncate_tables()`);
        return queryResult[0];
    }

    /**
     * toggle user status active/inactive
     * @param {*} query 
     * @returns 
     */
    async toggleUserStatus(query) {
        const queryResult = await db.raw(`CALL toggle_user_status(?)`, [query.user_id]);
        return queryResult[0];
    }

    /**
     * toggle user delete/undo
     * @param {*} query 
     * @returns 
     */
    async toggleUserDelete(query) {
        const queryResult = await db.raw(`CALL toggle_user_delete(?)`, [query.user_id]);
        return queryResult[0];
    }

    /**
     * Inserts a new model into the database then returns an instantiation of the model.
     *
     * @param {Object} properties The Model properties.
     * @param {array} returningId Options.
     * @returns {*} An instantiation of the model.
    */
    async batchinsertObjWithIds(properties, tableName = this.table) {
        let propertie = properties;

        if (this._hasTimestamps) {
            propertie = this._timestampAppender(propertie, "insert");
        }

        return db.batchInsert(tableName, properties, 1000)
            .then(function (ids) {
                return ids;
            }).catch(function (error) {
                return 0;
            });
    }

    /**
     * Create query for notification list.
     * @param {*} query 
     * @param {*} tableName 
     * @returns 
     */
    fetchNotificationData(created_at, cleared_at, query = {}, orWhere, receiver_type1, count, limit, offset, tableName = this.table, typeAll) {

        var result = db(tableName)
        if (count === 1) {
            result.count("id as notification_count")
        } else {
            result.select("id", "type", "type_id", "action", "title", "description", "is_read", "created_at")
        }
        result.where(function () {
            this.where(query)
                .orWhere(function () {
                    this.where(orWhere)
                        .andWhere(function () {
                            this.where(receiver_type1)
                                .orWhere({ receiver_type: typeAll })
                        });
                });
        });
        result.andWhere(function (q) {
            q.andWhere(`${tableName}.created_at`, '>', created_at)
            if (cleared_at) {
                q.andWhere(`${tableName}.created_at`, '>', cleared_at)
            }
        })
        result.orderBy("id", "Desc")

        if (count !== 1) {
            result.limit(limit)
                .offset(offset)
        }

        return result.then((res) => {
            if (count === 1) {
                return res[0].notification_count;
            } else {
                return res;
            }
        });
    }

    fetchBroadcastUsers(query = {}, limit, offset, tableName = this.table, search, count, selectColumn) {
        const folderPathDefault = commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
        const folderPath = commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
        var result = db(tableName)
        if (count === 1) {
            result.count("id as user_count")
        } else {
            result.select(selectColumn)
                .select(db.raw(`CASE WHEN ${tableName}.image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`))
        }
        result.where(query)
            .orderBy("id", "Desc")
        if (search) {
            result.where(builder => {
                builder.where(`${tableName}.first_name`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.email`, 'like', `%${search}%`)
                    .orWhere(`${tableName}.last_name`, 'like', `%${search}%`)
            })
        }
        if (count !== 1) {
            result.limit(limit)
                .offset(offset)
        }

        return result.then((res) => {
            if (count === 1) {
                return res[0].user_count;
            } else {
                return res;
            }
        });
    }

    updateSession(properties, query = {}, tableName = this.table, andQuery = {}) {
        return db(tableName)
            .update(properties)
            .where(query)
            .andWhere(andQuery)
            .innerJoin(`${tableConstants.C2C_USERS} as u`, "u.id", `${tableName}.user_id`)
            .then((res) => {
                return res;
            });
    }

    fetchBroadcastList(query = {}, tableName = this.table, limit, offset) {
        let prepareQuery = db(tableName);

        // Selecting fields with a case statement for receiver_name
        prepareQuery.select([
            'id',
            db.raw(`CASE 
                WHEN receiver_type = 1 THEN 'Driver' 
                WHEN receiver_type = 2 THEN 'Customer' 
                WHEN receiver_type = 3 THEN 'All users' 
                ELSE 'unknown' 
            END AS receiver_name`),
            'title',
            'description',
            'created_at'
        ]);

        // Adding the query filters
        prepareQuery.where(query);

        prepareQuery.orderBy('id', "DESC");

        // Checking if limit and offset are provided
        if (limit !== undefined && offset !== undefined) {
            prepareQuery.limit(limit).offset(offset);
        } else {
            // If limit and offset are not provided, count the total records
            prepareQuery = prepareQuery.then((rows) => {
                return db(tableName).where(query).count('id as total').then((count) => {
                    return count[0].total;
                });
            });
        }

        // Returning the query promise
        return prepareQuery.then((res) => {
            return res;
        });
    }


    fetchCompletedUnreleasedJobs(tableName) {
        return db(tableName)
            .select('id')
            .where('job_status', 'complete')
            .where(builder => {
                builder.whereNull('payment_release').orWhere('payment_release', '');
            })
            .whereRaw('updated_at < NOW() - INTERVAL 7 DAY');
    }
}
export default BaseModel;
// module.exports = BaseModel