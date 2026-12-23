class Kit < ActiveRecord::Base
  validates :name, presence: true, length: {maximum: 60}
  validates :id, inclusion: {in: 1..20}
  validate { errors.add(:zones, :invalid) unless Profile.valid?(zones) }

  def export_file
    return false unless ENV['KIT_DIRECTORY'] && Rails.env.development?
    KitFile.write(ENV.fetch('KIT_DIRECTORY'), attributes)
    true
  rescue SystemCallError => e
    Rails.logger.warn("Kit #{id} salvo no SQLite, falha na cópia JSON: #{e.message}")
    false
  end
end
