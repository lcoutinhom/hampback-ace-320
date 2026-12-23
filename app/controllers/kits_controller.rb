class KitsController < ActionController::Base
  protect_from_forgery with: :exception
  layout "application"
  def index
  end

  def show
    render json: {kit: Kit.find_by(id: params[:id])}
  end

  def update
    kit = Kit.find_or_initialize_by(id: params[:id])
    fields = params.permit(:name, zones: [:note, :level, :voice, :confirmed])
    if kit.update(fields.to_h)
      render json: {kit: kit}
    else
      render json: {error: "Confira o nome e as 17 zonas."}, status: 422
    end
  end
end
