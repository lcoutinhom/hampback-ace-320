FROM ruby:4.0-slim
RUN apt-get update && apt-get install -y --no-install-recommends build-essential libsqlite3-dev libyaml-dev pkg-config git && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY Gemfile .
RUN bundle install && useradd -m studio && mkdir -p storage tmp log && chown -R studio:studio /app
COPY --chown=studio:studio . .
USER studio
EXPOSE 3000
CMD ["sh","-c","bundle exec rails db:prepare && exec bundle exec puma -b tcp://0.0.0.0:3000 config.ru"]
