class Kit < ActiveRecord::Base
  validates :name, presence: true, length: {maximum: 60}
  validates :id, inclusion: {in: 1..20}
  validate { errors.add(:zones, :invalid) unless Profile.valid?(zones) }
end
