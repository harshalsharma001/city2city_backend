/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_job_history', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('job_id', 11).comment("FK->c2c_jobs.id").defaultTo(null);
            table.foreign('job_id').references('id').inTable('c2c_jobs').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('driver_id', 11).comment("FK->c2c_users.id");
            table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.enum('type', ['cancel-job', 'price-update']).comment('cancel-job, price-update');
            table.string('reason', 100).defaultTo(null);
            table.decimal('amount', 10, 2).defaultTo(null);
            table.decimal('commission', 5, 2).defaultTo(null);
            table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_job_history');
};
