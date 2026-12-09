const express = require("express");
const router = express.Router();

const UnblockRequest = require("../models/UnblockRequest");


// =========================================
// SEND UNBLOCK REQUEST
// =========================================

router.post("/", async (req, res) => {

    try {

        const {
            userEmail,
            message
        } = req.body;


        if (!userEmail || !message) {

            return res.status(400).json({
                message:
                    "User email and message are required."
            });

        }


        const newRequest =
            new UnblockRequest({
                userEmail,
                message
            });


        await newRequest.save();


        res.status(201).json({

            message:
                "Unblock request sent successfully.",

            request:
                newRequest

        });


    } catch (error) {

        console.log(
            "Unblock Request Error:",
            error
        );


        res.status(500).json({

            message:
                "Failed to send unblock request."

        });

    }

});



// =========================================
// GET ALL UNBLOCK REQUESTS
// =========================================

router.get("/", async (req, res) => {

    try {

        const requests =
            await UnblockRequest
                .find()
                .sort({
                    createdAt: -1
                });


        res.json(
            requests
        );


    } catch (error) {

        console.log(
            "Get Unblock Requests Error:",
            error
        );


        res.status(500).json({

            message:
                "Failed to fetch unblock requests."

        });

    }

});



// =========================================
// UPDATE UNBLOCK REQUEST STATUS
// =========================================

router.put("/:id", async (req, res) => {

    try {

        const {
            status
        } = req.body;


        if (
            !status ||
            ![
                "pending",
                "approved",
                "rejected"
            ].includes(status)
        ) {

            return res.status(400).json({

                message:
                    "Invalid unblock request status."

            });

        }


        const updatedRequest =
            await UnblockRequest.findByIdAndUpdate(

                req.params.id,

                {
                    status
                },

                {
                    new: true
                }

            );


        if (!updatedRequest) {

            return res.status(404).json({

                message:
                    "Unblock request not found."

            });

        }


        res.json({

            message:
                "Unblock request updated successfully.",

            request:
                updatedRequest

        });


    } catch (error) {

        console.log(
            "Update Unblock Request Error:",
            error
        );


        res.status(500).json({

            message:
                "Failed to update unblock request."

        });

    }

});


module.exports = router;