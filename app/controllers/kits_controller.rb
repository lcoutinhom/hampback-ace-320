class KitsController < ActionController::Base
  protect_from_forgery with: :exception
  layout "application"
  def index
    @version = Dir[Rails.root.join('app/**/*').to_s].filter_map do |path|
      File.mtime(path).to_f if File.file?(path)
    end.max.to_s
    return render json: {version: @version} if request.format.json?
    @names = Kit.order(:id).pluck(:id,:name).to_h
  end

  def show
    render json: {kit: Kit.find_by(id: params[:id])}
  end

  def update
    kit = Kit.find_or_initialize_by(id: params[:id])
    fields = params.permit(:name, zones: [:note, :level, :voice, :confirmed, {settings: Profile::SETTINGS}])
    if kit.update(fields.to_h)
      render json: {kit: kit, exported: kit.export_file}
    else
      render json: {error: "Confira o nome e as 17 zonas."}, status: 422
    end
  end
end
