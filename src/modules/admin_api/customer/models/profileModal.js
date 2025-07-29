class ProfileModel {
    constructor({ db }) {
        this.db = db; // knex or DB connection
    }

    async updateById(id, data) {
        return this.db('customers').where({ id }).update(data);
    }
}

module.exports = ProfileModel;
