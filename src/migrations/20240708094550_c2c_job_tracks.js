/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_job_tracks', function (table) {
        table.tinyint('stop_number', 4).defaultTo(null).after('action');
        table.enum('type', ['reached', 'resume']).defaultTo(null).after('stop_number');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_job_tracks', function (table) {
    });
};