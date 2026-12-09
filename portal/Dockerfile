# KP Memorial Trust portal: PocketBase on a Synology DS218+ (x86-64)
FROM alpine:3.20
ARG PB_VERSION=0.43.0
RUN apk add --no-cache ca-certificates unzip tzdata
ADD https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip /tmp/pb.zip
RUN unzip /tmp/pb.zip -d /pb/ && rm /tmp/pb.zip && chmod +x /pb/pocketbase
ENV TZ=Asia/Kolkata
EXPOSE 8090
CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb/pb_data", "--migrationsDir=/pb/pb_migrations", "--publicDir=/pb/pb_public"]
