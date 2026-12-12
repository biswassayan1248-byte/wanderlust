const { pipeline } = require("stream");

class CloudinaryStorage {
    constructor({ cloudinary, params }) {
        this.cloudinary = cloudinary;
        this.params = params;
    }

    _handleFile(req, file, callback) {
        let completed = false;
        const complete = (error, info) => {
            if (completed) return;
            completed = true;
            callback(error, info);
        };

        const uploadStream = this.cloudinary.uploader.upload_stream(
            this.params,
            (error, result) => {
                if (error) return complete(error);
                complete(null, {
                    path: result.secure_url,
                    size: result.bytes,
                    filename: result.public_id
                });
            }
        );

        pipeline(file.stream, uploadStream, (error) => {
            if (error) complete(error);
        });
    }

    _removeFile(req, file, callback) {
        this.cloudinary.uploader.destroy(file.filename, { invalidate: true }, callback);
    }
}

module.exports = CloudinaryStorage;
