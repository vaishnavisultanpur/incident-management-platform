import { useEffect, useState } from "react";

import axios from "axios";

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjMiLCJyb2xlIjoiQWRtaW4iLCJ0ZW5hbnRJZCI6InRlbmFudDEiLCJpYXQiOjE3Nzg5NDQyMTMsImV4cCI6MTc3OTAzMDYxM30.tBKwRsUpF71x_JEfASUx8wqQl5M5cJcfxzgNsrCWDKo";

interface Incident {

  id: string;

  title: string;

  description: string;

  priority: string;

  status: string;

  comments: any[];

  auditLogs: any[];
}

function Dashboard() {

  const [incidents, setIncidents] =
    useState<Incident[]>([]);

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [priority, setPriority] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // FETCH INCIDENTS

  const fetchIncidents = async () => {

    try {

      setLoading(true);

      setError("");

      const response =
        await axios.get(
          "http://localhost:5000/incidents",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setIncidents(response.data);

    } catch (error) {

      console.log(error);

      setError(
        "Failed to load incidents"
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    fetchIncidents();

  }, []);

  // CREATE INCIDENT

  const createIncident = async () => {

    try {

      await axios.post(

        "http://localhost:5000/incidents",

        {
          title,
          description,
          priority
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      fetchIncidents();

      setTitle("");

      setDescription("");

      setPriority("");

    } catch (error) {

      console.log(error);
    }
  };

  // UPDATE STATUS

  const updateStatus = async (
    id: string,
    status: string
  ) => {

    try {

      await axios.put(

        `http://localhost:5000/incidents/${id}`,

        {
          status
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      fetchIncidents();

    } catch (error) {

      console.log(error);
    }
  };

  // ADD COMMENT

  const addComment = async (
    incidentId: string,
    message: string
  ) => {

    try {

      await axios.post(

        `http://localhost:5000/incidents/${incidentId}/comments`,

        {
          message
        },

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      fetchIncidents();

    } catch (error) {

      console.log(error);
    }
  };

  // FILTER INCIDENTS

  const filteredIncidents =
    incidents.filter((incident) => {

      const matchesSearch =
        incident.title
          .toLowerCase()
          .includes(
            search.toLowerCase()
          );

      const matchesStatus =
        statusFilter === ""
        ||
        incident.status ===
        statusFilter;

      return (
        matchesSearch
        &&
        matchesStatus
      );
    });

  return (

    <div style={{ padding: "20px" }}>

      <h1>
        Incident Dashboard
      </h1>

      {/* CREATE INCIDENT */}

      <div
        style={{
          border: "1px solid gray",
          padding: "20px",
          marginBottom: "20px"
        }}
      >

        <h2>
          Create Incident
        </h2>

        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) =>
            setTitle(e.target.value)
          }
        />

        <br />
        <br />

        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(e.target.value)
          }
        />

        <br />
        <br />

        <input
          type="text"
          placeholder="Priority"
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value)
          }
        />

        <br />
        <br />

        <button
          onClick={createIncident}
        >
          Create Incident
        </button>

      </div>

      {/* SEARCH & FILTER */}

      <h2>
        Incidents
      </h2>

      <div
        style={{
          marginBottom: "20px"
        }}
      >

        <input
          type="text"
          placeholder="Search incidents"
          value={search}
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
        />

        {" "}

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value
            )
          }
        >

          <option value="">
            All Status
          </option>

          <option value="OPEN">
            OPEN
          </option>

          <option value="IN_PROGRESS">
            IN_PROGRESS
          </option>

          <option value="RESOLVED">
            RESOLVED
          </option>

        </select>

      </div>

      {/* LOADING */}

      {loading && (

        <p>
          Loading incidents...
        </p>
      )}

      {/* ERROR */}

      {error && (

        <p>
          {error}
        </p>
      )}

      {/* EMPTY STATE */}

      {!loading
      &&
      filteredIncidents.length === 0
      && (

        <p>
          No incidents found
        </p>
      )}

      {/* INCIDENT LIST */}

      {filteredIncidents.map(
        (incident) => (

          <div
            key={incident.id}
            style={{
              border:
                "1px solid gray",

              padding: "20px",

              marginBottom: "20px"
            }}
          >

            <h3>
              {incident.title}
            </h3>

            <p>
              {incident.description}
            </p>

            <p>
              Priority:
              {" "}
              {incident.priority}
            </p>

            <p>
              Status:
              {" "}
              {incident.status}
            </p>

            {/* UPDATE BUTTONS */}

            <button
              onClick={() =>
                updateStatus(
                  incident.id,
                  "IN_PROGRESS"
                )
              }
            >
              Start
            </button>

            {" "}

            <button
              onClick={() =>
                updateStatus(
                  incident.id,
                  "RESOLVED"
                )
              }
            >
              Resolve
            </button>

            {/* COMMENT */}

            <div
              style={{
                marginTop: "20px"
              }}
            >

              <input
                type="text"
                placeholder="Add comment"
                id={`comment-${incident.id}`}
              />

              {" "}

              <button
                onClick={() => {

                  const input =
                    document.getElementById(
                      `comment-${incident.id}`
                    ) as HTMLInputElement;

                  addComment(
                    incident.id,
                    input.value
                  );

                  input.value = "";
                }}
              >
                Add Comment
              </button>

            </div>

            {/* COMMENTS */}

            <div
              style={{
                marginTop: "20px"
              }}
            >

              <h4>
                Comments
              </h4>

              {incident.comments?.map(
                (comment: any) => (

                  <div
                    key={comment.id}
                    style={{
                      marginBottom:
                        "10px"
                    }}
                  >

                    <p>
                      {comment.message}
                    </p>

                  </div>
                )
              )}

            </div>

            {/* ACTIVITY TIMELINE */}

            <div
              style={{
                marginTop: "20px"
              }}
            >

              <h4>
                Activity Timeline
              </h4>

              {incident.auditLogs?.map(
                (log: any) => (

                  <div
                    key={log.id}
                    style={{
                      borderLeft:
                        "2px solid gray",

                      paddingLeft:
                        "10px",

                      marginBottom:
                        "10px"
                    }}
                  >

                    <p>
                      {log.action}
                    </p>

                    <small>
                      {new Date(
                        log.createdAt
                      ).toLocaleString()}
                    </small>

                  </div>
                )
              )}

            </div>

          </div>
        )
      )}

    </div>
  );
}

export default Dashboard;