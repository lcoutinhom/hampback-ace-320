Rails.application.routes.draw do
  post "/usb-report", to: "usb_reports#create"
  root "kits#index"
  resources :kits, only: [:show, :update], constraints: {id: /[1-9]|1[0-9]|20/}
end
