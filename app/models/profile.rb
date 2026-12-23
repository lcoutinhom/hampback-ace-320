module Profile
  def self.valid?(rows)
    return false unless rows.is_a?(Array) && rows.size == 17
    rows.all? do |row|
      row.is_a?(Hash) && row.keys.sort == %w[confirmed level note voice] &&
        row['note'].is_a?(Integer) && row['note'].between?(0,127) &&
        row['level'].is_a?(Integer) && row['level'].between?(1,100) &&
        row['voice'].is_a?(String) && row['voice'].size <= 80 &&
        [true,false].include?(row['confirmed'])
    end
  end
end
