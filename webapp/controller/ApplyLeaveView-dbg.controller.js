sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("leaveapplicationnsp.leaveapplicationmodule.controller.ApplyLeaveView", {

        onSubmit: async function () {

            var sId = this.byId("empId").getValue();
            var sName = this.byId("empName").getValue();
            var sEmail = this.byId("empEmail").getValue();
            var sStart = this.byId("startDate").getDateValue();
            var sEnd = this.byId("endDate").getDateValue();
            var sType = this.byId("leaveType").getSelectedItem().getText();
            var sReason = this.byId("reason").getValue();

            if (!sId || !sName || !sEmail || !sStart || !sEnd || !sReason) {
                MessageToast.show("Please fill all fields.");
                return;
            }

            var iTotalDays = this._calculateDays(sStart, sEnd);
            
            this.byId("totalDays").setValue(iTotalDays);

            const oPayload = {
                "definitionId": "us10.57760202trial.multilevelapprovaldemo.multilevelApprovalProcess",
                "context": {
                    "employee": {
                        "EmpName": sName,
                        "empMail": sEmail,
                        "empApprover1": "manager1@example.com",
                        "empApprover2": "manager2@example.com",
                        "empApprover3": "hrhead@example.com",
                        "ID": sId,
                        "LeaveStartDate": sStart.toISOString().split("T")[0],
                        "LeaveEndDate": sEnd.toISOString().split("T")[0],
                        "LeaveDays": iTotalDays,
                        "Reason": sReason,
                        "LeaveType": sType
                    }
                }
            };

            try {
                const response = await fetch(
                    "/destinations/workflow_trigger_dest/workflow/rest/v1/workflow-instances",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                            // ❗ No CSRF, No Authorization required
                        },
                        body: JSON.stringify(oPayload)
                    }
                );

                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(errText);
                }

                const result = await response.json();
                console.log("Workflow started:", result);
                MessageToast.show("Workflow triggered successfully!");

            } catch (e) {
                console.error("Workflow error:", e);
                MessageToast.show("Error triggering workflow: " + e.message);
            }
        },

        _calculateDays: function (startDate, endDate) {
            var diff = endDate.getTime() - startDate.getTime();
            return Math.floor(diff / (1000 * 3600 * 24)) + 1;
        }
    });
});
