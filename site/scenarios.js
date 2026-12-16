function flow(id,title,roles,states,rows,ref,subtitle) {
  return {id,title,roles,initial:states[0],ref,subtitle,steps:rows.map(([role,label,done],i)=>({
    id:'step'+i,role:roles[role],label,done,from:states[i],to:states[i+1]
  }))}
}
export const examples = [
 flow('parcel','Delivery',['Dispatcher','Courier','Recipient'],['Queued','Assigned','On_route','Delivered','Received'],[
 [0,'Assign courier','Courier assigned'],[1,'Pick up parcel','Parcel collected'],[1,'Deliver parcel','Parcel delivered'],[2,'Confirm receipt','Receipt confirmed']
 ],'DL-2048','Parcel delivery'),
 flow('wallet','Banking',['Member','Reviewer'],['Draft','Pending','Approved','Posted'],[
 [0,'Request transfer','Transfer requested'],[1,'Approve transfer','Transfer approved'],[0,'Send $240','Transfer posted']
 ],'TX-5821','Transfer request'),
 flow('viewing','Property',['Buyer','Agent'],['Available','Requested','Booked','Visited'],[
 [0,'Request a tour','Tour requested'],[1,'Confirm time','Tour booked'],[0,'Check in','Visit recorded']
 ],'RE-7490','Property tour'),
 flow('trip','Travel',['Planner','Guest','Host'],['Draft','Invited','Accepted','Confirmed'],[
 [0,'Invite guest','Invitation created'],[1,'Join trip','Guest joined'],[2,'Confirm stay','Stay confirmed']
 ],'TR-8620','Group trip')
]
