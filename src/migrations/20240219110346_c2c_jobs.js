/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_jobs', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('user_id', 11).comment("FK->c2c_users.id").defaultTo(null);
            table.foreign('user_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('category_id', 11).comment("FK->c2c_categories.id").defaultTo(null);
            table.foreign('category_id').references('id').inTable('c2c_categories').onDelete('CASCADE').onUpdate('NO ACTION');
            table.text('source_location');
            table.decimal('source_latitude', 11, 8);
            table.decimal('source_longitude', 11, 8);
            table.integer('source_property_type_id', 11).comment("FK->c2c_master_data.id").defaultTo(null);
            table.foreign('source_property_type_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('source_floor_id', 11).comment("FK->c2c_master_data.id").defaultTo(null);
            table.foreign('source_floor_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
            table.boolean('is_source_lift').defaultTo(0).comment('0:no, 1:yes');
            table.text('destination_location');
            table.decimal('destination_latitude', 11, 8);
            table.decimal('destination_longitude', 11, 8);
            table.integer('destination_property_type_id', 11).comment("FK->c2c_master_data.id").defaultTo(null);
            table.foreign('destination_property_type_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('destination_floor_id', 11).comment("FK->c2c_master_data.id").defaultTo(null);
            table.foreign('destination_floor_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
            table.boolean('is_destination_lift').defaultTo(0).comment('0:no, 1:yes');
            table.json('add_stop')
            table.integer('vehicle_type_id', 11).comment("FK->c2c_vehicle_infos.id").defaultTo(null);
            table.foreign('vehicle_type_id').references('id').inTable('c2c_vehicle_infos').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('helper_id', 11).comment("FK->c2c_master_data.id").defaultTo(null);
            table.foreign('helper_id').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');
            table.date('availability_date');
            table.time('availability_time');
            table.string('estimated_time', 20);

            table.boolean('is_packing').defaultTo(0).comment('0:no, 1:yes');

            table.integer('driver_id', 11).comment("FK->c2c_users.id").defaultTo(null);
            table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.decimal('amount', 10, 2)

            table.enum('request_status', ['pending', 'accept', 'reject_driver', 'reject_customer']).defaultTo('pending').comment('pending, accept, reject_driver, reject_customer');

            table.enum('job_status', ['pending', 'inprogress', 'complete', 'reject_driver', 'reject_customer', 'cancel_by_admin']).defaultTo('pending').comment('pending, inprogress, complete, reject_driver, reject_customer, cancel_by_admin');

            table.json('payment_json');

            table.enum('payment_status', ['pending', 'failed', 'complete']).defaultTo('pending').comment('pending, failed, failed, complete');

            table.enum('payment_release', ['request_payment', 'release_payment']).defaultTo(null).comment('request_payment, release_payment');


            table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
            table.datetime('updated_at').defaultTo(null);
        }).then(() => {
            // Use raw query to add an index on register_type
            return knex.raw('ALTER TABLE `c2c_jobs` ADD INDEX `idx_request_status` (`request_status`)')
        }).then(() => {
            // Use raw query to add an index on signup_type
            return knex.raw('ALTER TABLE `c2c_jobs` ADD INDEX `idx_job_status` (`job_status`)')
        }).then(() => {
            return knex.raw('ALTER TABLE `c2c_jobs` ADD INDEX `idx_payment_status` (`payment_status`)')


        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_jobs');

};
