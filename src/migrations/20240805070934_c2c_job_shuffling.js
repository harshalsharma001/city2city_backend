/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_job_shuffling', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('job_id', 11).comment("FK->c2c_jobs.id").defaultTo(null);
            table.foreign('job_id').references('id').inTable('c2c_jobs').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('driver_id', 11).defaultTo(null).comment("FK->c2c_users.id");
            table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('job_track_id', 11).defaultTo(null).comment("FK->c2c_job_tracks.id");
            table.foreign('job_track_id').references('id').inTable('c2c_job_tracks').onDelete('CASCADE').onUpdate('NO ACTION');
            table.text('new_location');
            table.decimal('new_latitude', 11, 8);
            table.decimal('new_longitude', 11, 8);
            table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_job_shuffling');
};
