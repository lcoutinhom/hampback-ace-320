module Profile
  SETTINGS = %w[sound volume pitch pan decay reverb chorus sensitivity threshold curve crosstalk retrigger other].freeze

  def self.settings_valid?(values)
    values.is_a?(Hash) && (values.keys - SETTINGS).empty? &&
      values.values.all? { |value| value.is_a?(String) && value.size <= 80 }
  end

  def self.valid?(rows)
    return false unless rows.is_a?(Array) && rows.size == 17
    rows.all? do |row|
      row.is_a?(Hash) && settings_valid?(row.fetch("settings", {})) &&
        (row.keys - ["settings"]).sort == %w[confirmed level note voice] &&
        row['note'].is_a?(Integer) && row['note'].between?(0,127) &&
        row['level'].is_a?(Integer) && row['level'].between?(1,100) &&
        row['voice'].is_a?(String) && row['voice'].size <= 80 &&
        [true,false].include?(row['confirmed'])
    end
  end
end
