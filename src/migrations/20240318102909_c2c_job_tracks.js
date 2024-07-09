/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('c2c_job_tracks', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('job_id', 11).comment("FK->c2c_jobs.id");
        table.foreign('job_id').references('id').inTable('c2c_jobs').onDelete('CASCADE').onUpdate('NO ACTION');
        table.enum('action', ['start', 'pickup', 'on-the-way', 'stop', 'reached', 'delivered']).notNullable().comment('start,pickup,on-the-way,stop,reached,delivered');
        table.string('image', 150).defaultTo(null);
        table.dateTime("created_at").notNullable();
    })

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTable('c2c_job_tracks');
};
