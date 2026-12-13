ALTER TABLE bookings
  ADD COLUMN idempotency_key uuid,
  ADD COLUMN request_hash text,
  ADD CONSTRAINT booking_idempotency_payload CHECK (
    (idempotency_key IS NULL) = (request_hash IS NULL)
  );

CREATE UNIQUE INDEX bookings_user_idempotency_idx
  ON bookings (user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;
